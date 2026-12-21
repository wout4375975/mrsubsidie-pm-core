/**
 * Document categories shared by every Mistersubsidie portal. Regeling
 * document requirements reference these names, and Airtable PartnerDocuments
 * records use exactly these values.
 */
export const PARTNER_DOCUMENT_CATEGORIES = [
  "Getekende tijdregistratie",
  "Geaccordeerd projectrapport",
  "Voortgangsrapport",
  "Kostenoverzicht / financieel",
  "Eindrapport",
  "Correspondentie",
  "Cursusmateriaal",
  "Loonstroken",
  "Externe kosten (bewijs)",
  "Overig",
] as const;

export type PartnerDocumentCategory =
  (typeof PARTNER_DOCUMENT_CATEGORIES)[number];
