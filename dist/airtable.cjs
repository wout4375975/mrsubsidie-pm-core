'use strict';

// src/airtable.ts
var AIRTABLE_DATA_API_ROOT = "https://api.airtable.com/v0";
var AIRTABLE_CONTENT_API_ROOT = "https://content.airtable.com/v0";
var AIRTABLE_PAGE_SIZE = 100;
function escapeAirtableFormulaValue(value) {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}
function equalsFormula(fieldName, value) {
  return `{${fieldName}} = "${escapeAirtableFormulaValue(value)}"`;
}
function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}
function retryAfterMilliseconds(retryAfter) {
  if (!retryAfter) return null;
  const seconds = Number(retryAfter);
  if (Number.isFinite(seconds) && seconds >= 0) return seconds * 1e3;
  const retryAt = Date.parse(retryAfter);
  return Number.isFinite(retryAt) ? Math.max(0, retryAt - Date.now()) : null;
}
function isRetrySafe(method, retryMode) {
  if (retryMode === "never") return false;
  return retryMode === "safe" || method === "GET" || method === "HEAD" || method === "PATCH";
}
function isTransientStatus(status) {
  return status === 429 || status >= 500;
}
function createAirtableClient(options) {
  const requestTimeoutMs = options.requestTimeoutMs ?? 15e3;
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
  function retryDelayMilliseconds(attempt, retryAfter) {
    const requiredDelay = retryAfterMilliseconds(retryAfter);
    if (requiredDelay !== null) return requiredDelay;
    const exponentialDelay = retryBaseDelayMs * 2 ** attempt;
    return exponentialDelay + Math.floor(Math.random() * 100);
  }
  function tableUrl(table, recordId) {
    const { baseId } = credentials();
    const route = `${AIRTABLE_DATA_API_ROOT}/${baseId}/${encodeURIComponent(table)}`;
    return recordId ? `${route}/${encodeURIComponent(recordId)}` : route;
  }
  async function request(url, init = {}) {
    const { apiKey } = credentials();
    const { retryMode, ...fetchInit } = init;
    const method = (fetchInit.method ?? "GET").toUpperCase();
    const retrySafe = isRetrySafe(method, retryMode);
    const maxAttempts = retrySafe ? maxRetryAttempts : 1;
    const doFetch = options.fetch ?? globalThis.fetch;
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      let response;
      try {
        response = await doFetch(url, {
          ...fetchInit,
          method,
          signal: AbortSignal.timeout(requestTimeoutMs),
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            ...fetchInit.headers ?? {}
          }
        });
      } catch (error) {
        if (retrySafe && attempt + 1 < maxAttempts) {
          await wait(retryDelayMilliseconds(attempt, null));
          continue;
        }
        const message2 = `Airtable request failed (network) \u2014 ${method} ${url}: ${error instanceof Error ? error.message : String(error)}`;
        logger.error("[Airtable]", message2);
        throw new Error(message2, { cause: error });
      }
      if (response.ok) return await response.json();
      const responseBody = await response.text();
      if (retrySafe && isTransientStatus(response.status) && attempt + 1 < maxAttempts) {
        await wait(
          retryDelayMilliseconds(attempt, response.headers.get("retry-after"))
        );
        continue;
      }
      let airtableCode = `HTTP_${response.status}`;
      try {
        const parsed = JSON.parse(responseBody);
        if (typeof parsed.error === "string") {
          airtableCode = parsed.error;
        } else if (parsed.error?.type) {
          airtableCode = parsed.error.type;
        }
      } catch {
      }
      const message = `Airtable request failed (${response.status}) \u2014 ${method} ${url}: ${responseBody}`;
      const cause = {
        error: airtableCode,
        statusCode: response.status,
        message,
        method,
        url,
        responseBody
      };
      logger.error("[Airtable]", message);
      const err = new Error(message);
      err.cause = cause;
      throw err;
    }
    throw new Error(
      `Airtable request retry loop ended unexpectedly \u2014 ${method} ${url}`
    );
  }
  async function listRecords(table, listOptions = {}) {
    const allRecords = [];
    let offset;
    do {
      const params = new URLSearchParams({
        pageSize: String(AIRTABLE_PAGE_SIZE)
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
      const payload = await request(
        `${tableUrl(table)}?${params.toString()}`
      );
      allRecords.push(...payload.records);
      offset = payload.offset;
    } while (offset && (!listOptions.maxRecords || allRecords.length < listOptions.maxRecords));
    return listOptions.maxRecords ? allRecords.slice(0, listOptions.maxRecords) : allRecords;
  }
  function getRecord(table, recordId) {
    return request(tableUrl(table, recordId));
  }
  function createRecord(table, fields) {
    return request(tableUrl(table), {
      method: "POST",
      body: JSON.stringify({ fields })
    });
  }
  function updateRecord(table, recordId, fields) {
    return request(tableUrl(table, recordId), {
      method: "PATCH",
      body: JSON.stringify({ fields })
    });
  }
  function deleteRecord(table, recordId) {
    return request(
      tableUrl(table, recordId),
      { method: "DELETE" }
    );
  }
  function uploadAttachment(input) {
    const { baseId } = credentials();
    const url = `${AIRTABLE_CONTENT_API_ROOT}/${baseId}/${encodeURIComponent(input.recordId)}/${encodeURIComponent(input.fieldIdOrName)}/uploadAttachment`;
    return request(url, {
      method: "POST",
      body: JSON.stringify({
        contentType: input.contentType,
        filename: input.filename,
        file: input.fileBase64
      })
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
    uploadAttachment
  };
}

exports.AIRTABLE_CONTENT_API_ROOT = AIRTABLE_CONTENT_API_ROOT;
exports.AIRTABLE_DATA_API_ROOT = AIRTABLE_DATA_API_ROOT;
exports.AIRTABLE_PAGE_SIZE = AIRTABLE_PAGE_SIZE;
exports.createAirtableClient = createAirtableClient;
exports.equalsFormula = equalsFormula;
exports.escapeAirtableFormulaValue = escapeAirtableFormulaValue;
//# sourceMappingURL=airtable.cjs.map
//# sourceMappingURL=airtable.cjs.map