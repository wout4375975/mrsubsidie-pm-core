/**
 * Shared Airtable REST client for the portals.
 *
 * Every portal talks to its own base with the same table names. This module
 * holds the transport: authentication, timeouts, retries on transient
 * failures, error details and cursor-based pagination. Portal-specific
 * behaviour (table names, audit log, conflict handling) stays in the portal.
 */

export type AirtableFields = Record<string, unknown>;

export type AirtableRecord<T extends AirtableFields = AirtableFields> = {
  id: string;
  createdTime: string;
  fields: T;
};

export type AirtableListOptions = {
  filterByFormula?: string;
  sort?: Array<{ field: string; direction?: "asc" | "desc" }>;
  /** Stops after this many records. Without it, every page is fetched. */
  maxRecords?: number;
};

export type AirtableRequestInit = RequestInit & {
  /** "safe" retries any method; "never" disables retries. */
  retryMode?: "safe" | "never";
};

export type AirtableRequestErrorCause = {
  error: string;
  statusCode: number;
  message: string;
  method: string;
  url: string;
  responseBody: string;
};

export type AirtableClientOptions = {
  /** Read at call time, so configuration errors surface on use. */
  getBaseId: () => string;
  /** Read at call time; a missing key throws on the first request. */
  getApiKey: () => string | undefined;
  /** Defaults to the global fetch, looked up on every request. */
  fetch?: typeof fetch;
  logger?: Pick<Console, "error">;
  requestTimeoutMs?: number;
  maxRetryAttempts?: number;
  retryBaseDelayMs?: number;
};

type AirtableListResponse<T extends AirtableFields> = {
  records: AirtableRecord<T>[];
  offset?: string;
};

export const AIRTABLE_DATA_API_ROOT = "https://api.airtable.com/v0";
export const AIRTABLE_CONTENT_API_ROOT = "https://content.airtable.com/v0";
/** Largest page size the Airtable list endpoint accepts. */
export const AIRTABLE_PAGE_SIZE = 100;

export function escapeAirtableFormulaValue(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

export function equalsFormula(fieldName: string, value: string) {
  return `{${fieldName}} = "${escapeAirtableFormulaValue(value)}"`;
}

function wait(milliseconds: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, milliseconds));
}

function retryAfterMilliseconds(retryAfter: string | null) {
  if (!retryAfter) return null;
  const seconds = Number(retryAfter);
  if (Number.isFinite(seconds) && seconds >= 0) return seconds * 1_000;
  const retryAt = Date.parse(retryAfter);
  return Number.isFinite(retryAt) ? Math.max(0, retryAt - Date.now()) : null;
}

function isRetrySafe(
  method: string,
  retryMode: AirtableRequestInit["retryMode"],
) {
  if (retryMode === "never") return false;
  return (
    retryMode === "safe" ||
    method === "GET" ||
    method === "HEAD" ||
    method === "PATCH"
  );
}

function isTransientStatus(status: number) {
  return status === 429 || status >= 500;
}

export function createAirtableClient<TTable extends string = string>(
  options: AirtableClientOptions,
) {
  const requestTimeoutMs = options.requestTimeoutMs ?? 15_000;
  const maxRetryAttempts = options.maxRetryAttempts ?? 3;
  const retryBaseDelayMs = options.retryBaseDelayMs ?? 200;
  const logger = options.logger ?? console;

  function credentials() {
    const baseId = options.getBaseId();
    const apiKey = options.getApiKey();
    if (!apiKey) {
      throw new Error("Airtable is not configured on the server.");
    }
    return { baseId, apiKey };
  }

  function retryDelayMilliseconds(attempt: number, retryAfter: string | null) {
    const requiredDelay = retryAfterMilliseconds(retryAfter);
    if (requiredDelay !== null) return requiredDelay;
    const exponentialDelay = retryBaseDelayMs * 2 ** attempt;
    return exponentialDelay + Math.floor(Math.random() * 100);
  }

  function tableUrl(table: TTable, recordId?: string) {
    const { baseId } = credentials();
    const route = `${AIRTABLE_DATA_API_ROOT}/${baseId}/${encodeURIComponent(table)}`;
    return recordId ? `${route}/${encodeURIComponent(recordId)}` : route;
  }

  async function request<T>(
    url: string,
    init: AirtableRequestInit = {},
  ): Promise<T> {
    const { apiKey } = credentials();
    const { retryMode, ...fetchInit } = init;
    const method = (fetchInit.method ?? "GET").toUpperCase();
    const retrySafe = isRetrySafe(method, retryMode);
    const maxAttempts = retrySafe ? maxRetryAttempts : 1;
    const doFetch = options.fetch ?? globalThis.fetch;

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      let response: Response;
      try {
        response = await doFetch(url, {
          ...fetchInit,
          method,
          signal: AbortSignal.timeout(requestTimeoutMs),
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            ...(fetchInit.headers ?? {}),
          },
        });
      } catch (error) {
        if (retrySafe && attempt + 1 < maxAttempts) {
          await wait(retryDelayMilliseconds(attempt, null));
          continue;
        }
        const message = `Airtable request failed (network) — ${method} ${url}: ${error instanceof Error ? error.message : String(error)}`;
        logger.error("[Airtable]", message);
        throw new Error(message, { cause: error });
      }

      if (response.ok) return (await response.json()) as T;

      const responseBody = await response.text();
      if (
        retrySafe &&
        isTransientStatus(response.status) &&
        attempt + 1 < maxAttempts
      ) {
        await wait(
          retryDelayMilliseconds(attempt, response.headers.get("retry-after")),
        );
        continue;
      }

      let airtableCode = `HTTP_${response.status}`;
      try {
        const parsed = JSON.parse(responseBody) as {
          error?: { type?: string } | string;
        };
        if (typeof parsed.error === "string") {
          airtableCode = parsed.error;
        } else if (parsed.error?.type) {
          airtableCode = parsed.error.type;
        }
      } catch {
        // The raw response body stays available in the error cause.
      }

      const message = `Airtable request failed (${response.status}) — ${method} ${url}: ${responseBody}`;
      const cause: AirtableRequestErrorCause = {
        error: airtableCode,
        statusCode: response.status,
        message,
        method,
        url,
        responseBody,
      };
      logger.error("[Airtable]", message);
      const err = new Error(message);
      (err as Error & { cause?: unknown }).cause = cause;
      throw err;
    }

    throw new Error(
      `Airtable request retry loop ended unexpectedly — ${method} ${url}`,
    );
  }

  /**
   * Lists records, following Airtable's offset cursor until the last page
   * (or until maxRecords is reached). There is no upper limit on the number
   * of records returned.
   */
  async function listRecords<T extends AirtableFields>(
    table: TTable,
    listOptions: AirtableListOptions = {},
  ): Promise<AirtableRecord<T>[]> {
    const allRecords: AirtableRecord<T>[] = [];
    let offset: string | undefined;

    do {
      const params = new URLSearchParams({
        pageSize: String(AIRTABLE_PAGE_SIZE),
      });
      if (listOptions.filterByFormula)
        params.set("filterByFormula", listOptions.filterByFormula);
      if (listOptions.maxRecords)
        params.set("maxRecords", String(listOptions.maxRecords));
      listOptions.sort?.forEach((sort, index) => {
        params.set(`sort[${index}][field]`, sort.field);
        params.set(`sort[${index}][direction]`, sort.direction ?? "asc");
      });
      if (offset) params.set("offset", offset);

      const payload = await request<AirtableListResponse<T>>(
        `${tableUrl(table)}?${params.toString()}`,
      );
      allRecords.push(...payload.records);
      offset = payload.offset;
    } while (
      offset &&
      (!listOptions.maxRecords || allRecords.length < listOptions.maxRecords)
    );

    return listOptions.maxRecords
      ? allRecords.slice(0, listOptions.maxRecords)
      : allRecords;
  }

  function getRecord<T extends AirtableFields>(
    table: TTable,
    recordId: string,
  ): Promise<AirtableRecord<T>> {
    return request<AirtableRecord<T>>(tableUrl(table, recordId));
  }

  function createRecord<T extends AirtableFields>(
    table: TTable,
    fields: T,
  ): Promise<AirtableRecord<T>> {
    return request<AirtableRecord<T>>(tableUrl(table), {
      method: "POST",
      body: JSON.stringify({ fields }),
    });
  }

  function updateRecord<T extends AirtableFields>(
    table: TTable,
    recordId: string,
    fields: Partial<T>,
  ): Promise<AirtableRecord<T>> {
    return request<AirtableRecord<T>>(tableUrl(table, recordId), {
      method: "PATCH",
      body: JSON.stringify({ fields }),
    });
  }

  function deleteRecord(
    table: TTable,
    recordId: string,
  ): Promise<{ id: string; deleted: boolean }> {
    return request<{ id: string; deleted: boolean }>(
      tableUrl(table, recordId),
      { method: "DELETE" },
    );
  }

  /**
   * Uploads a file straight into one attachment field. Airtable expects the
   * raw base64 string, without a data-URL prefix.
   */
  function uploadAttachment<T extends AirtableFields>(input: {
    recordId: string;
    fieldIdOrName: string;
    contentType: string;
    filename: string;
    fileBase64: string;
  }): Promise<AirtableRecord<T>> {
    const { baseId } = credentials();
    const url = `${AIRTABLE_CONTENT_API_ROOT}/${baseId}/${encodeURIComponent(input.recordId)}/${encodeURIComponent(input.fieldIdOrName)}/uploadAttachment`;
    return request<AirtableRecord<T>>(url, {
      method: "POST",
      body: JSON.stringify({
        contentType: input.contentType,
        filename: input.filename,
        file: input.fileBase64,
      }),
    });
  }

  return {
    request,
    tableUrl,
    listRecords,
    getRecord,
    createRecord,
    updateRecord,
    deleteRecord,
    uploadAttachment,
  };
}

export type AirtableClient<TTable extends string = string> = ReturnType<
  typeof createAirtableClient<TTable>
>;
