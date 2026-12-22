import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AIRTABLE_PAGE_SIZE,
  createAirtableClient,
  equalsFormula,
  type AirtableRecord,
} from "../src/airtable";

const baseId = "appTestBase000001";

function record(id: string): AirtableRecord {
  return { id, createdTime: "2026-12-01T00:00:00.000Z", fields: { Name: id } };
}

function page(records: AirtableRecord[], offset?: string) {
  return new Response(
    JSON.stringify({ records, ...(offset ? { offset } : {}) }),
    {
      status: 200,
    },
  );
}

function client(fetchMock: typeof fetch, options: { apiKey?: string } = {}) {
  const apiKey = "apiKey" in options ? options.apiKey : "pat_test";
  return createAirtableClient<"HourEntries" | "Partners">({
    getBaseId: () => baseId,
    getApiKey: () => apiKey,
    fetch: fetchMock,
    logger: { error: () => undefined },
    retryBaseDelayMs: 0,
  });
}

/** Builds n pages of 100 records (the last one may be shorter). */
function pagedFetch(totalRecords: number) {
  const pages: AirtableRecord[][] = [];
  for (let start = 0; start < totalRecords; start += AIRTABLE_PAGE_SIZE) {
    pages.push(
      Array.from(
        { length: Math.min(AIRTABLE_PAGE_SIZE, totalRecords - start) },
        (_, index) => record(`rec${start + index}`),
      ),
    );
  }
  return vi.fn(async (url: string) => {
    const offset = new URL(url).searchParams.get("offset");
    const index = offset ? Number(offset.replace("cursor", "")) : 0;
    const next = index + 1 < pages.length ? `cursor${index + 1}` : undefined;
    return page(pages[index] ?? [], next);
  });
}

afterEach(() => {
  vi.useRealTimers();
});

describe("Airtable-client: paginering", () => {
  it("haalt alle pagina's op, ook boven 1000 records", async () => {
    const fetchMock = pagedFetch(2_345);

    const records = await client(
      fetchMock as unknown as typeof fetch,
    ).listRecords("HourEntries");

    expect(records).toHaveLength(2_345);
    expect(records[0]?.id).toBe("rec0");
    expect(records.at(-1)?.id).toBe("rec2344");
    expect(new Set(records.map((item) => item.id)).size).toBe(2_345);
    expect(fetchMock).toHaveBeenCalledTimes(24);
    const lastUrl = new URL(fetchMock.mock.calls.at(-1)![0]);
    expect(lastUrl.searchParams.get("offset")).toBe("cursor23");
    expect(lastUrl.searchParams.get("pageSize")).toBe("100");
    expect(lastUrl.searchParams.has("maxRecords")).toBe(false);
  });

  it("stuurt filter en sortering op elke pagina mee", async () => {
    const fetchMock = pagedFetch(150);

    await client(fetchMock as unknown as typeof fetch).listRecords(
      "HourEntries",
      {
        filterByFormula: equalsFormula("PartnerName", 'WEG-Wise "Africa"'),
        sort: [{ field: "Date", direction: "desc" }],
      },
    );

    expect(fetchMock).toHaveBeenCalledTimes(2);
    for (const [url] of fetchMock.mock.calls) {
      const params = new URL(url).searchParams;
      expect(params.get("filterByFormula")).toBe(
        '{PartnerName} = "WEG-Wise \\"Africa\\""',
      );
      expect(params.get("sort[0][field]")).toBe("Date");
      expect(params.get("sort[0][direction]")).toBe("desc");
    }
  });

  it("stopt bij maxRecords en geeft er niet meer terug", async () => {
    const fetchMock = pagedFetch(500);

    const records = await client(
      fetchMock as unknown as typeof fetch,
    ).listRecords("HourEntries", { maxRecords: 150 });

    expect(records).toHaveLength(150);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(
      new URL(fetchMock.mock.calls[0]![0]).searchParams.get("maxRecords"),
    ).toBe("150");
  });

  it("bouwt de tabel-URL met base en gecodeerde tabelnaam", async () => {
    const fetchMock = vi.fn(async () => page([]));

    await client(fetchMock as unknown as typeof fetch).listRecords("Partners");

    expect(fetchMock).toHaveBeenCalledWith(
      `https://api.airtable.com/v0/${baseId}/Partners?pageSize=100`,
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({ Authorization: "Bearer pat_test" }),
      }),
    );
  });
});

describe("Airtable-client: herhalen en fouten", () => {
  it("herhaalt een GET na 429 met Retry-After", async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response('{"error":{"type":"RATE_LIMITED"}}', {
          status: 429,
          headers: { "Retry-After": "1" },
        }),
      )
      .mockResolvedValueOnce(page([record("recA")]));

    const pending = client(fetchMock).listRecords("Partners");
    await vi.advanceTimersByTimeAsync(1_000);

    await expect(pending).resolves.toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("herhaalt een PATCH na 503 maar een POST nooit", async () => {
    const patchFetch = vi
      .fn()
      .mockResolvedValueOnce(new Response("tijdelijk", { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(record("recA"))));
    await client(patchFetch).updateRecord("Partners", "recA", { Name: "x" });
    expect(patchFetch).toHaveBeenCalledTimes(2);

    const postFetch = vi
      .fn()
      .mockResolvedValue(new Response("tijdelijk", { status: 503 }));
    await expect(
      client(postFetch).createRecord("Partners", { Name: "x" }),
    ).rejects.toThrow("Airtable request failed (503)");
    expect(postFetch).toHaveBeenCalledTimes(1);
  });

  it("geeft de Airtable-foutcode en status mee in de cause", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response('{"error":{"type":"INVALID_PERMISSIONS"}}', {
          status: 403,
        }),
      );

    const error: unknown = await client(fetchMock)
      .getRecord("Partners", "recA")
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(Error);
    expect((error as Error).cause).toMatchObject({
      error: "INVALID_PERMISSIONS",
      statusCode: 403,
      method: "GET",
      url: `https://api.airtable.com/v0/${baseId}/Partners/recA`,
    });
  });

  it("weigert zonder API-sleutel voordat er een request wordt gedaan", async () => {
    const fetchMock = vi.fn();

    await expect(
      client(fetchMock, { apiKey: undefined }).listRecords("Partners"),
    ).rejects.toThrow("Airtable is not configured on the server.");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("stuurt bijlagen naar de Content API", async () => {
    const fetchMock = vi.fn(
      async () => new Response(JSON.stringify(record("recA"))),
    );

    await client(fetchMock as unknown as typeof fetch).uploadAttachment({
      recordId: "recA",
      fieldIdOrName: "Bestand",
      contentType: "application/pdf",
      filename: "a.pdf",
      fileBase64: "AAAA",
    });

    expect(fetchMock).toHaveBeenCalledWith(
      `https://content.airtable.com/v0/${baseId}/recA/Bestand/uploadAttachment`,
      expect.objectContaining({ method: "POST" }),
    );
  });
});
