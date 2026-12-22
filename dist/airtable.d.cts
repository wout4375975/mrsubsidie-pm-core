/**
 * Shared Airtable REST client for the portals.
 *
 * Every portal talks to its own base with the same table names. This module
 * holds the transport: authentication, timeouts, retries on transient
 * failures, error details and cursor-based pagination. Portal-specific
 * behaviour (table names, audit log, conflict handling) stays in the portal.
 */
type AirtableFields = Record<string, unknown>;
type AirtableRecord<T extends AirtableFields = AirtableFields> = {
    id: string;
    createdTime: string;
    fields: T;
};
type AirtableListOptions = {
    filterByFormula?: string;
    sort?: Array<{
        field: string;
        direction?: "asc" | "desc";
    }>;
    /** Stops after this many records. Without it, every page is fetched. */
    maxRecords?: number;
};
type AirtableRequestInit = RequestInit & {
    /** "safe" retries any method; "never" disables retries. */
    retryMode?: "safe" | "never";
};
type AirtableRequestErrorCause = {
    error: string;
    statusCode: number;
    message: string;
    method: string;
    url: string;
    responseBody: string;
};
type AirtableClientOptions = {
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
declare const AIRTABLE_DATA_API_ROOT = "https://api.airtable.com/v0";
declare const AIRTABLE_CONTENT_API_ROOT = "https://content.airtable.com/v0";
/** Largest page size the Airtable list endpoint accepts. */
declare const AIRTABLE_PAGE_SIZE = 100;
declare function escapeAirtableFormulaValue(value: string): string;
declare function equalsFormula(fieldName: string, value: string): string;
declare function createAirtableClient<TTable extends string = string>(options: AirtableClientOptions): {
    request: <T>(url: string, init?: AirtableRequestInit) => Promise<T>;
    tableUrl: (table: TTable, recordId?: string) => string;
    listRecords: <T extends AirtableFields>(table: TTable, listOptions?: AirtableListOptions) => Promise<AirtableRecord<T>[]>;
    getRecord: <T extends AirtableFields>(table: TTable, recordId: string) => Promise<AirtableRecord<T>>;
    createRecord: <T extends AirtableFields>(table: TTable, fields: T) => Promise<AirtableRecord<T>>;
    updateRecord: <T extends AirtableFields>(table: TTable, recordId: string, fields: Partial<T>) => Promise<AirtableRecord<T>>;
    deleteRecord: (table: TTable, recordId: string) => Promise<{
        id: string;
        deleted: boolean;
    }>;
    uploadAttachment: <T extends AirtableFields>(input: {
        recordId: string;
        fieldIdOrName: string;
        contentType: string;
        filename: string;
        fileBase64: string;
    }) => Promise<AirtableRecord<T>>;
};
type AirtableClient<TTable extends string = string> = ReturnType<typeof createAirtableClient<TTable>>;

export { AIRTABLE_CONTENT_API_ROOT, AIRTABLE_DATA_API_ROOT, AIRTABLE_PAGE_SIZE, type AirtableClient, type AirtableClientOptions, type AirtableFields, type AirtableListOptions, type AirtableRecord, type AirtableRequestErrorCause, type AirtableRequestInit, createAirtableClient, equalsFormula, escapeAirtableFormulaValue };
