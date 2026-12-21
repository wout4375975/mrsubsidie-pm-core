/**
 * Document categories shared by every Mistersubsidie portal. Regeling
 * document requirements reference these names, and Airtable PartnerDocuments
 * records use exactly these values.
 */
declare const PARTNER_DOCUMENT_CATEGORIES: readonly ["Getekende tijdregistratie", "Geaccordeerd projectrapport", "Voortgangsrapport", "Kostenoverzicht / financieel", "Eindrapport", "Correspondentie", "Cursusmateriaal", "Loonstroken", "Externe kosten (bewijs)", "Overig"];
type PartnerDocumentCategory = (typeof PARTNER_DOCUMENT_CATEGORIES)[number];

export { PARTNER_DOCUMENT_CATEGORIES, type PartnerDocumentCategory };
