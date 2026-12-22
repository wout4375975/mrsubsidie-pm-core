import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const uiEntries = [
  "avatar",
  "badge",
  "button",
  "card",
  "dialog",
  "dropdown-menu",
  "label",
  "scroll-area",
  "select",
  "separator",
  "sheet",
  "skeleton",
  "toggle",
  "tooltip",
  "utils",
];
const requiredFiles = [
  "dist/index.js",
  "dist/index.cjs",
  "dist/index.d.ts",
  ...["airtable", "partner-documents", "project-config", "regelingen/index"].flatMap(entry => [
    `dist/${entry}.js`,
    `dist/${entry}.cjs`,
    `dist/${entry}.d.ts`,
  ]),
  ...uiEntries.flatMap(entry => [
    `dist/ui/${entry}.js`,
    `dist/ui/${entry}.cjs`,
    `dist/ui/${entry}.d.ts`,
  ]),
];
for (const file of requiredFiles) {
  assert.equal(existsSync(file), true, `Ontbrekend buildbestand: ${file}`);
}

const packageManifest = JSON.parse(readFileSync("package.json", "utf8"));
assert.equal(packageManifest.name, "@wout4375975/mrsubsidie-pm-core");
assert.equal(packageManifest.version, "0.5.0");
assert.ok(packageManifest.exports["./airtable"]);
assert.ok(packageManifest.exports["./project-config"]);
assert.ok(packageManifest.exports["./regelingen"]);
assert.ok(packageManifest.exports["./partner-documents"]);
assert.equal(packageManifest.private, false);
assert.equal(packageManifest.publishConfig, undefined);
for (const entry of uiEntries) {
  assert.ok(packageManifest.exports[`./ui/${entry}`]);
}

assert.equal(existsSync(".npmrc"), false, "De core gebruikt geen npm-registryconfiguratie.");

const esmRootPackage = await import(pathToFileURL(resolve("dist/index.js")).href);
const require = createRequire(import.meta.url);
const cjsRootPackage = require(resolve("dist/index.cjs"));
assert.deepEqual(Object.keys(esmRootPackage), []);
assert.deepEqual(Object.keys(cjsRootPackage), []);

const esmBadgePackage = await import(
  pathToFileURL(resolve("dist/ui/badge.js")).href
);
const cjsBadgePackage = require(resolve("dist/ui/badge.cjs"));
const esmUtilsPackage = await import(
  pathToFileURL(resolve("dist/ui/utils.js")).href
);
assert.equal(typeof esmBadgePackage.Badge, "function");
assert.equal(typeof esmBadgePackage.badgeVariants, "function");
assert.equal(typeof cjsBadgePackage.Badge, "function");
assert.equal(typeof esmUtilsPackage.cn, "function");

const esmRegelingen = await import(
  pathToFileURL(resolve("dist/regelingen/index.js")).href
);
const cjsRegelingen = require(resolve("dist/regelingen/index.cjs"));
assert.deepEqual([...esmRegelingen.REGELING_CODES], ["SLIM", "MIT", "HOP"]);
assert.equal(cjsRegelingen.getRegelingConfigForCode("HOP").defaultSubsidyPercentage, 100);

const esmProjectConfig = await import(
  pathToFileURL(resolve("dist/project-config.js")).href
);
const cjsProjectConfig = require(resolve("dist/project-config.cjs"));
assert.equal(typeof esmProjectConfig.createProjectConfig, "function");
assert.equal(typeof cjsProjectConfig.createProjectConfig, "function");

const esmAirtable = await import(pathToFileURL(resolve("dist/airtable.js")).href);
const cjsAirtable = require(resolve("dist/airtable.cjs"));
assert.equal(typeof esmAirtable.createAirtableClient, "function");
assert.equal(typeof cjsAirtable.createAirtableClient, "function");
assert.equal(esmAirtable.equalsFormula("A", 'x"y'), '{A} = "x\\"y"');

console.log("Package-build, UI-ingangen en tokenloze gitdistributie zijn gevalideerd.");
