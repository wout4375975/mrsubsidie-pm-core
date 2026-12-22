# Changelog

Alle relevante wijzigingen aan deze package worden in dit bestand vastgelegd.

## 0.5.0 — 2026-12-22

- Nieuwe ingang `./airtable`: `createAirtableClient({ getBaseId, getApiKey })` met `listRecords` (volgt de offset-cursor over alle pagina's, geen grens van 1000 records; `maxRecords` stopt eerder), `getRecord`, `createRecord`, `updateRecord`, `deleteRecord`, `uploadAttachment` en `request`. Herhaalt GET/HEAD/PATCH bij 429 en 5xx (met `Retry-After`), POST en DELETE nooit tenzij `retryMode: "safe"`. Fouten dragen een `cause` met Airtable-foutcode, status, methode en URL. Plus `equalsFormula` en `escapeAirtableFormulaValue`. Gedrag ongewijzigd overgenomen uit de gedeelde portal (`portal-v1.0.3`); tabelnamen, auditlog en conflictafhandeling blijven in de portal.
- Geen nieuwe dependencies.

## 0.4.0 — 2026-12-21

- Nieuwe ingang `./project-config`: `createProjectConfig(environment)` valideert de `PROJECT_*`- en `AIRTABLE_BASE_ID`-instellingen van een deployment en bouwt de projectconfiguratie (`ProjectConfig`, `ProjectEnvironment`). Inhoud ongewijzigd overgenomen uit de gedeelde portal (`portal-v1.0.2`); de functie is puur, de portal houdt de cache en leest `process.env`.
- Nieuwe dependency: `zod` (^4.1.12), dezelfde versie die de portals al gebruiken.

## 0.3.0 — 2026-12-21

- Nieuwe ingang `./regelingen`: de regelingconfiguraties SLIM, MIT en HOP (percentage, kostentypen, verplichte bewijsstukken, rapportagestructuur) plus `REGELING_CODES`, `getRegelingConfigForCode`, `isRegelingCode` en `isRegelingType`. Inhoud ongewijzigd overgenomen uit de gedeelde portal (`portal-v1.0.1`).
- Nieuwe ingang `./partner-documents`: `PARTNER_DOCUMENT_CATEGORIES` en het type `PartnerDocumentCategory`.
- Geen nieuwe dependencies; de UI-ingangen zijn ongewijzigd.

## Onversieerde distributiewijziging — 2026-10-09

- De core-repository is openbaar en wordt de standaarddistributieroute voor tokenloze portals.
- De gecontroleerde `dist/`-releaseoutput wordt in git vastgelegd, zodat portals een exacte core-commit als dependency kunnen pinnen zonder registrycredential.
- GitHub Packages kan publiek zichtbaar zijn, maar de GitHub npm-registry vereist ook voor publieke packages een token bij installatie. `npm.pkg.github.com` is daarom niet de route voor WebDev-productiebouw of andere tokenloze portals.
- De packageversie en de export-interface zijn hierbij niet gewijzigd; dit is uitsluitend een wijziging in distributie en toegang.

## 0.2.0 — 2026-10-09

- Gedeelde stateless UI-primitieven als stabiele subpath-exports onder `./ui/*`.
- Eerste package-ingangen: `utils`, `badge`, `label` en `separator`.
- Aanvullend meegenomen stateless UI-primitieven: avatar, card, dialog, dropdown-menu, scroll-area, select, sheet, skeleton, toggle en tooltip.
- `button` is als afzonderlijke export beschikbaar, maar wordt in Horeca pas na de controlemodules gemigreerd.
- `input`, `textarea`, `sidebar` en `sonner` blijven buiten deze release wegens portalhooks, thema- of compositieafhankelijkheden.
- Packagecontrole verifieert alle UI-ingangen voor ESM, CommonJS en TypeScript-declaraties.

## 0.1.0 — 2026-10-09

- Eerste private GitHub Packages-release van `@wout4375975/mrsubsidie-pm-core`.
- TypeScript- en tsup-basis met ESM-, CommonJS- en type-output.
- CI met lint, typecontrole, tests, build, tarballcontrole en publicatie naar GitHub Packages.
- Bewust nog geen publieke API; UI-exports volgen in versie `0.2.0`.
