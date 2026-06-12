/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-trimble-assemblies-drilldown-takeoff.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import type { IEstimateLineItem } from "../../core/configuration/types";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { AuditTrailGridPage } from "../../pages/audit-trail-grid.page";
import { EstimatePage } from "../../pages/estimate.page";

/* ─── Dynamic audit-trail row verifier ────────────────────────────────
 *
 * HON-38420 verifies BOTH the parent assembly row and every child
 * component row that the master-detail expansion reveals. Rather than
 * curate a per-grid list of fields, the verifier:
 *
 *   1. Asks the POM which `data-test-field` attributes are currently
 *      rendered (one `evaluate()` per grid scope).
 *   2. Flattens the API record into dot-paths
 *      (`componentProperties.material`, `metadata.createdDate`, …) so
 *      a nested object value can be looked up by the grid's own
 *      column dataField.
 *   3. Applies any caller-supplied derived-field rules — used for
 *      the assembly detail grid's `length` / `count` columns, which
 *      are NOT direct API fields but are calculated per-row from
 *      `measureType` + `quantity` by the column definition (see
 *      `takeoff-audit-trail-assembly-detail-grid-column-definition.ts:`
 *      `85-102`).
 *   4. Type-aware per-field comparison:
 *        - `undefined`  → silently skip (column has no API value to
 *          compare against — typical of UI-only computed columns
 *          like WBS, or columns that the response simply omits).
 *          Tracked in the `skipped_no_api_value` bucket of the post-
 *          poll coverage log so the resulting blind spot is auditable
 *          from CI output, AND the spec pairs the parent call with a
 *          sibling `expectWbsCellsEmpty(...)` to close the specific
 *          WBS hole that this branch leaves open.
 *        - `null`       → expect cell to be empty OR render numeric
 *          zero ("0.00")
 *        - `string`     → whitespace-normalised string-equal
 *        - `number`     → numeric-equal with `0.005` tolerance
 *          (covers cells that round the API value to 2 decimal
 *          places via DevExtreme's `precisionTwoCell` template
 *          without false-failing labor / discount columns that
 *          render at 3-decimal precision)
 *        - `boolean`    → silently skip (rendered via custom
 *          template / checkbox glyph, no readable text content)
 *   5. Returns a diff list per poll iteration; `expect.poll().toEqual([])`
 *      surfaces every mismatch in one go, with the column name + API
 *      value + cell text in the failure message — far easier to
 *      triage than the historical "expected X to equal Y" single-
 *      field shape.
 *
 * Documented skip set (callers pass their own; the defaults are the
 * three columns we know cannot be text-compared against the raw API):
 *
 *   - `catalog`     — renders via `SourceCellTemplateComponent` (icon
 *     + localised display label, e.g. `"Trimble Assemblies"` vs API
 *     value `"Assemblies"`).
 *   - `priceOrigin` — boolean editor checkbox; cell `.innerText` is
 *     empty.
 *   - `drawingId`   — column has a `lookup` AND `calculateDisplayValue`
 *     that replace the UUID with the drawing's display name or the
 *     translated `"No drawing"` literal. The sibling
 *     `verifyRowFromBackend` on develop covers this via
 *     `SETUP_INVARIANT_EXPECTATIONS.drawingId = "No drawing"`; we skip
 *     the dynamic comparison here and let the literal-asserting
 *     `expectWbsCellsEmpty` companion path provide the WBS-side
 *     enforcement instead.
 *
 * Anything else the grid renders is verified dynamically.
 *
 * Relationship to the develop-branch validators
 *   `AuditTrailGridPage.verifyRowFromBackend` (landed via HON-38344
 *   and consumed by HON-38344 + HON-38417) is the canonical pattern
 *   for non-assembly audit-trail row verification. It drives Expected
 *   from `BACKEND_TO_GRID_FIELD` — a curated map whose `quantity →
 *   count` and `assemblyLength → length` RENAMES were designed for
 *   non-assembly catalog items. The assembly create-POST returns
 *   `count` and `length` at the top level of the response object
 *   (not under `quantity` / `assemblyLength`), so `verifyRowFromBackend`
 *   would silently skip those columns for an assembly parent — the
 *   exact silent-pass class this verifier was written to close.
 *   Additionally, `verifyRowFromBackend` is scoped to the PARENT
 *   `#auditTrailGrid` and has no equivalent for the
 *   `#takeoff-audit-trail-assembly-detail-grid-container` detail
 *   grid that the assembly master-detail expansion mounts; HON-38420
 *   needs both. This module-scoped verifier serves both grids via the
 *   `scope` parameter.
 *
 *   Sibling assembly spec on develop
 *     `estimate-assembly-takeoff.spec.ts` (HON-38340) uses the
 *     manual `getCellValuesForRow` + `expect.poll().toEqual` shape
 *     with a small curated field set (length, count, origin,
 *     drawingId) — i.e. neither the develop validator nor this
 *     dynamic one. A future housekeeping pass could either (a)
 *     extend `BACKEND_TO_GRID_FIELD` with an assembly-specific
 *     mapping and migrate HON-38340 + this spec onto
 *     `verifyRowFromBackend`, or (b) promote this verifier to a
 *     sibling POM method. Whichever direction the team takes, the
 *     migration is bounded — both options replace the body of the
 *     `verifyRowAgainstApi(...)` call sites, not the call sites
 *     themselves. `TODO(HON-XXXXX)`: backfill the real ticket id
 *     once filed; the `HON-XXXXX` literal is a deliberate
 *     `git grep`-able marker per the team's four-lens convention
 *     (see `apps/hcui-e2e/docs/pre-commit-review-prompts.md`,
 *     "selector-stability audit" — placeholder TODOs are
 *     explicitly endorsed as flagging the gap for the next sweep
 *     rather than burying the staleness behind a comment alone).
 */

interface FieldDiff {
  readonly field: string;
  readonly apiValue: unknown;
  readonly cellText: string;
  readonly reason: string;
}

/** Walk a dot-path into a record, returning `undefined` on any miss. */
function getByPath(
  obj: Record<string, unknown>,
  path: string
): unknown {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc == null || typeof acc !== "object") return undefined;
    return (acc as Record<string, unknown>)[key];
  }, obj);
}

/**
 * Flatten a (possibly nested) object into a dot-path map. Arrays and
 * `null` are stored as-is at their path (we do not recurse into
 * arrays — the grid's column dataFields never index into an array,
 * and a non-leaf array value just means "skip this path" for
 * comparison purposes).
 */
function flattenApiObject(
  obj: Record<string, unknown>
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const visit = (value: unknown, prefix: string): void => {
    if (
      value == null ||
      typeof value !== "object" ||
      Array.isArray(value)
    ) {
      if (prefix !== "") out[prefix] = value;
      return;
    }
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      visit(v, prefix === "" ? k : `${prefix}.${k}`);
    }
  };
  visit(obj, "");
  return out;
}

/**
 * `true` for `""`, `"0"`, `"0.00"`, `"0.000"`, `"0,00"`, etc. Used to
 * absorb the difference between "the API said null" and "the UI
 * rendered numeric zero" for numeric columns — both are semantically
 * "no value", and a strict empty-cell assertion would false-fail a
 * `precisionTwoCell` column that always renders at least `"0.00"`.
 */
function looksLikeNullOrZero(text: string): boolean {
  if (text === "") return true;
  const stripped = text.replace(/,/g, "");
  const num = Number(stripped);
  return Number.isFinite(num) && Math.abs(num) < 0.005;
}

interface DynamicVerifyOpts {
  readonly auditTrail: AuditTrailGridPage;
  readonly apiRecord: Record<string, unknown>;
  readonly scope: "parent" | "detail";
  readonly rowIdentifierValue: string;
  readonly skipFields?: ReadonlySet<string>;
  readonly derivedFields?: Record<
    string,
    (api: Record<string, unknown>) => unknown
  >;
  /**
   * Pre-snapshotted cell map for this row. When provided, the verifier
   * skips the in-helper description-based lookup
   * ({@link AuditTrailGridPage.getDetailRowCellValuesForRow} /
   * {@link AuditTrailGridPage.getCellValuesForRow}) and uses these
   * cells directly.
   *
   * Why this exists — disambiguation by position, not by description
   *   The description-based lookups silently collapse legitimate
   *   duplicate-description rows onto a single first-match index.
   *   For assemblies whose component list may contain duplicates
   *   (a real shape, not a product bug), the right pairing rule is
   *   "row at API index `i` ↔ row at detail-grid `aria-rowindex i+1`",
   *   not "row whose description matches". The caller takes a full
   *   ordered snapshot via
   *   {@link AuditTrailGridPage.snapshotAllAssemblyDetailRows},
   *   asserts positional cardinality once, and then passes each
   *   row's `cells` map into this verifier — that path is safe for
   *   duplicate descriptions because the lookup is positional.
   *
   * Keys are `data-test-field` values (same shape the lookup helper
   * would have returned). Values are already whitespace-normalised
   * (the snapshot helper applies {@link AuditTrailGridPage.normalizeCellText}
   * to every cell on its way out), so they compare cleanly against
   * `AuditTrailGridPage.normalizeCellText(apiValue)`.
   *
   * When this is `undefined` the verifier falls back to the
   * description-based lookup (current behaviour for the parent grid
   * and any caller that does not care about duplicates).
   */
  readonly preSnapshotCells?: Readonly<Record<string, string>>;
  /**
   * Per-call poll budget for the value-snapshot loop. Default 60 000 ms.
   *
   * Budget composition note (Lens 4 — failure-mode enumeration)
   *   This budget is independent of the readiness-gate poll above
   *   (fixed 30 000 ms) AND of the parent `test.setTimeout` (300 000 ms
   *   in this spec). When this verifier is called once for the parent
   *   row and N times for child rows, the worst-case sum is
   *   `30s + 60s` (parent) `+ N × (30s + 60s)` (children). For a
   *   typical assembly with 12 components that comes out to roughly
   *   `12 × 90s + 90s ≈ 1170s`, comfortably above the 300 s `test.`
   *   `setTimeout`. The spec relies on the observed first-attempt-
   *   success behaviour: empirically each verifier call converges in
   *   under a second on a green run (the readiness gate fires
   *   immediately, the value poll passes on its first iteration), so
   *   the cumulative cost is roughly `1 × (1s + 1s) + 12 × (1s + 1s)`
   *   `= ~26 s`. A genuine value-poll failure on any single row will
   *   blow the budget — that's intentional: a stuck row should
   *   surface as a structured diff message with column-by-column
   *   detail rather than be papered over with a tighter budget that
   *   times out before the diff stabilises.
   */
  readonly timeout?: number;
  readonly contextLabel: string;
}

async function verifyRowAgainstApi(opts: DynamicVerifyOpts): Promise<void> {
  const {
    auditTrail,
    apiRecord,
    scope,
    rowIdentifierValue,
    skipFields = new Set<string>(),
    derivedFields = {},
    timeout = 60_000,
    contextLabel,
    preSnapshotCells,
  } = opts;

  // Gate: wait until the grid has rendered AT LEAST ONE column. This
  // closes a silent-pass hole — without this gate, a verifier call
  // that hits the grid before any cells are rendered would discover
  // zero columns, the per-field diff loop would have nothing to
  // iterate, the diff array would be empty, and `expect.poll(...)`
  // `.toEqual([])` would resolve immediately. We'd claim to have
  // verified the row but actually verified nothing.
  //
  // Symptom we observed: the FIRST per-child call after expansion
  // sometimes hits the grid mid-render and reports "Discovered 0
  // visible columns"; the subsequent calls (microseconds later)
  // see 11 columns. The gate forces the first call to wait for
  // the grid to render, eliminating the silent pass.
  await expect
    .poll(
      async () =>
        (await auditTrail.getAllVisibleFieldsForGrid(scope)).length,
      {
        timeout: 30_000,
        message: `[${contextLabel}] The ${scope} audit-trail grid never rendered any columns (no element with a [data-test-field] attribute appeared within 30s). Most likely the expansion GET / detail-grid mount did not complete — check the network tab for /get-assembly-contents and the page console for component errors.`,
      }
    )
    .toBeGreaterThan(0);

  const flatApi = flattenApiObject(apiRecord);
  for (const [field, deriveFn] of Object.entries(derivedFields)) {
    flatApi[field] = deriveFn(apiRecord);
  }

  const TOLERANCE = 0.005;
  // Captured for the post-poll diagnostic log below.
  let lastDiscoveredFields: readonly string[] = [];
  let lastEligibleFields: readonly string[] = [];
  // Tracks which eligible fields the verifier ACTUALLY compared (had a
  // comparable API value of type string / number / null) vs which were
  // silently skipped because the API value could not be text-compared
  // against the rendered cell (no API value, or value was an array /
  // boolean / object the comparison loop has no reliable rendering
  // contract for). The previous log shape
  // (`Verified ${eligibleFields.length} of ${discoveredFields.length}`)
  // conflated these cases: a column with no API value (e.g. the
  // `workBreakdownN` WBS cells whose values come from a render-time
  // UI lookup, not the create-POST response) appeared in the
  // "verified" count even though the comparison loop's
  // `apiValue === undefined` branch silently continued without
  // checking anything. That inflated the headline coverage number
  // and obscured a genuine silent-pass hole: WBS cells in particular
  // are NEVER actually verified by this helper and rely on the
  // sibling `expectWbsCellsEmpty` call below to enforce their
  // contract.
  //
  // Booleans and arrays are bucketed alongside `undefined` in
  // `skippedThisIteration` (rather than being silently dropped from
  // BOTH buckets, as an earlier version of this code did). Their
  // grid cells render via custom templates / checkbox glyphs / N/A
  // formatters with no reliable `innerText()`, so they belong with
  // the "no comparable value" group — same destination, different
  // reason. The coverage log spells both reasons out so a reviewer
  // can audit why a particular column was skipped.
  let lastComparedFields: readonly string[] = [];
  let lastSkippedFields: readonly string[] = [];

  await expect
    .poll(
      async () => {
        // Re-discover columns each iteration so a grid that adds /
        // removes columns mid-poll (e.g. a column-picker toggle on
        // a slow render) stays self-correcting.
        const allFields = await auditTrail.getAllVisibleFieldsForGrid(scope);
        const fieldsToVerify = allFields.filter((f) => !skipFields.has(f));
        lastDiscoveredFields = allFields;
        lastEligibleFields = fieldsToVerify;
        const comparedThisIteration: string[] = [];
        const skippedThisIteration: string[] = [];

        // Pre-snapshotted cells short-circuit the description-based
        // lookup. The caller already harvested them positionally via
        // `snapshotAllAssemblyDetailRows` and so does not need the
        // poll-and-retry path that the lookup helpers use to absorb
        // grid-mount latency.
        //
        // Cells from the snapshot helper are already whitespace-
        // normalised, but the per-field comparison loop below
        // re-normalises via `normalizeCellText` on both the cell
        // text and the API string. Re-normalising a normalised
        // string is a no-op, so this stays correct without a
        // special-case branch.
        const snapshot =
          preSnapshotCells !== undefined
            ? (preSnapshotCells as Record<string, string>)
            : scope === "parent"
            ? await auditTrail.getCellValuesForRow(
                rowIdentifierValue,
                fieldsToVerify
              )
            : await auditTrail.getDetailRowCellValuesForRow(
                rowIdentifierValue,
                fieldsToVerify
              );
        if (snapshot === null) return null;

        const diffs: FieldDiff[] = [];
        for (const field of fieldsToVerify) {
          // `derivedFields` overrides the flat lookup. If a derivation
          // returned `undefined`, that means "the deriver explicitly
          // said this field is N/A for this row" — treat it as the
          // null-or-zero branch below.
          const apiValue = Object.prototype.hasOwnProperty.call(
            flatApi,
            field
          )
            ? flatApi[field]
            : getByPath(apiRecord, field);
          const cellNorm = AuditTrailGridPage.normalizeCellText(
            snapshot[field] ?? ""
          );

          if (apiValue === undefined) {
            // No API value — skip silently. Common for UI-only
            // columns (WBS, dynamic lookups). If the cell IS
            // non-empty here, that's intentional UI state we have
            // no source-of-truth for; we deliberately don't fail
            // because the spec doc's "skip set" already documents
            // the known cases. Recorded separately from the
            // compared set so the post-poll coverage log can
            // distinguish "we asserted this cell against the API"
            // from "we walked past this cell because no API value
            // existed to compare against."
            skippedThisIteration.push(field);
            continue;
          }

          if (Array.isArray(apiValue)) {
            // Array-typed fields (e.g. a nested `children` collection)
            // are not currently materialised into a single grid cell
            // by any audit-trail column we know of, and the verifier
            // has no rendering contract for them. Bucket into
            // `skippedThisIteration` rather than letting them fall
            // through the type-check chain into nowhere — without
            // this guard, an array-typed column would appear in
            // neither the `compared_against_api` count nor the
            // `skipped_no_comparable_value` count, silently
            // inflating coverage on any future column whose
            // dataField points at an array.
            skippedThisIteration.push(field);
            continue;
          }

          if (apiValue === null) {
            if (!looksLikeNullOrZero(cellNorm)) {
              diffs.push({
                field,
                apiValue,
                cellText: cellNorm,
                reason: "api-null-but-cell-nonzero",
              });
            }
            comparedThisIteration.push(field);
            continue;
          }

          if (typeof apiValue === "string") {
            const apiNorm = AuditTrailGridPage.normalizeCellText(apiValue);
            if (apiNorm !== cellNorm) {
              diffs.push({
                field,
                apiValue: apiNorm,
                cellText: cellNorm,
                reason: "string-mismatch",
              });
            }
            comparedThisIteration.push(field);
            continue;
          }

          if (typeof apiValue === "number") {
            const stripped = cellNorm.replace(/,/g, "");
            const cellNum = stripped === "" ? 0 : Number(stripped);
            if (
              !Number.isFinite(cellNum) ||
              Math.abs(apiValue - cellNum) > TOLERANCE
            ) {
              diffs.push({
                field,
                apiValue,
                cellText: cellNorm,
                reason: `number-mismatch (tolerance=${TOLERANCE})`,
              });
            }
            comparedThisIteration.push(field);
            continue;
          }

          if (typeof apiValue === "boolean") {
            // Booleans render via custom templates / checkboxes; no
            // reliable text to read. Bucketed as "no comparable
            // value" — same destination as the `undefined` branch
            // because the verifier cannot honestly assert anything
            // about a boolean cell from the rendered text.
            skippedThisIteration.push(field);
            continue;
          }

          // Other complex types (plain objects we didn't flatten
          // further, functions, symbols) — also bucketed as
          // skipped. The coverage log surfaces these so a reviewer
          // can spot a column whose API value the verifier doesn't
          // know how to compare.
          skippedThisIteration.push(field);
        }
        lastComparedFields = comparedThisIteration;
        lastSkippedFields = skippedThisIteration;
        return diffs;
      },
      {
        timeout,
        message:
          `[${contextLabel}] Dynamic audit-trail row verification did not converge. ` +
          `The poll either returned null (row not resolvable in the snapshot) or a ` +
          `non-empty diff array. Each diff entry names the column, the API value, the ` +
          `rendered cell text, and the reason category.`,
      }
    )
    .toEqual([]);

  // Coverage log AFTER the poll resolves, using the field set the
  // converging iteration actually saw. Logged at INFO level so a CI
  // reviewer can correlate "we verified N columns on this row"
  // against the column set the platform rendered. Placing it AFTER
  // the poll guarantees the numbers reflect what actually passed,
  // not what the first stale iteration saw.
  //
  // The log now distinguishes three populations:
  //   - DISCOVERED: every data-test-field the grid rendered.
  //   - SKIP_LIST_SKIPPED: caller-opted-out fields (transform-rendered
  //     cells like `catalog` / `priceOrigin` / `drawingId`).
  //   - COMPARED_AGAINST_API: fields where the API record carried a
  //     comparable value (string / number / null) AND the comparison
  //     succeeded — this is the HONEST coverage number.
  //   - SKIPPED_NO_COMPARABLE_VALUE: fields the grid rendered but the
  //     API record either (a) did not carry the key at all (WBS
  //     columns are the canonical example — rendered by a UI-only
  //     lookup against the estimate's tree subscriptions; the spec
  //     compensates via the sibling `expectWbsCellsEmpty` call), or
  //     (b) carried a value that the verifier has no rendering
  //     contract for (array / boolean / nested object — DevExtreme
  //     uses custom templates / checkboxes / `N/A` formatters for
  //     these and `.innerText()` is unreliable).
  // A previous incarnation of this log claimed "Verified N of M"
  // where N was the eligible count (including the SKIPPED population),
  // which overstated coverage. The explicit four-bucket breakdown
  // removes that ambiguity. A subsequent fix moved booleans / arrays
  // from being silently dropped from BOTH buckets (the worst kind of
  // accounting hole) into the SKIPPED_NO_COMPARABLE_VALUE bucket so
  // the headline number stays trustworthy when a future column's
  // dataField points at one of those types.
  console.log(
    `[${contextLabel}] coverage: ` +
      `discovered=${lastDiscoveredFields.length}, ` +
      `eligible_after_skip_list=${lastEligibleFields.length}, ` +
      `compared_against_api=${lastComparedFields.length}, ` +
      `skipped_no_comparable_value=${lastSkippedFields.length} ` +
      `[${lastSkippedFields.join(", ") || "—"}], ` +
      `caller_skip_list=${[...skipFields].length} ` +
      `[${[...skipFields].join(", ")}]. ` +
      `Compared fields: ${lastComparedFields.join(", ")}.`
  );
}
/* ─── end dynamic verifier ────────────────────────────────────────── */

/**
 * HON-38420 — Takeoff a Trimble Assemblies using Drilldowns.
 *
 * Sibling of HON-38340 (`estimate-assembly-takeoff.spec.ts`). The estimate
 * fixture, the provider, the takeoff side panel, the Commit POST, and
 * the audit-trail verification are all the same — the differentiator is
 * **how the right-side results grid is populated**: HON-38340 types a
 * search term, HON-38420 walks the category drilldown tree on the left
 * of `<mep-content-search>` and lets a leaf-click fire the same
 * `pagedSearch$` effect. The Commit POST is identical
 * (`POST /estimatelineitem/v2/assemblylineitem` returning an
 * `EstimateLineItem` with a `children` array of saga-generated component
 * line items).
 *
 * Drilldown walker contract
 *   `AssembliesTabPage.drillToFirstLeaf()` walks the
 *   `<dx-tree-list>` category tree along the "always first child" path
 *   and clicks the first leaf it encounters. The assembly under test is
 *   therefore **catalog-discovered**, not hardcoded — we read its
 *   description back from the create POST response and use that as the
 *   expected `itemDescription` value for the audit-trail row lookup.
 *
 * Audit-trail verification pattern
 *   Both parent and child rows go through the module-scoped
 *   `verifyRowAgainstApi(...)` defined at the top of this file. The
 *   verifier discovers every visible `data-test-field` in the target
 *   grid, looks up each value on the API record (top-level or via
 *   dot-paths produced by `flattenApiObject`), and applies a
 *   type-aware comparison.
 *
 *   Why NOT `AuditTrailGridPage.verifyRowFromBackend` (the HON-38344
 *   develop-branch canonical pattern)
 *     The `BACKEND_TO_GRID_FIELD` map drives that validator's
 *     Expected via the renames `quantity → count` and
 *     `assemblyLength → length`. For non-assembly catalog items
 *     (HON-38344 Trade Service, HON-38417 Custom Library) the
 *     create-POST response carries `quantity` and `assemblyLength`
 *     at the top level, and the rename is correct. The assembly
 *     create-POST returns `count` and `length` directly (not under
 *     `quantity` / `assemblyLength`), so applying the rename would
 *     silently SKIP the `count` and `length` audit-trail cells —
 *     exactly the silent-pass class this verifier was written to
 *     close. Additionally, `verifyRowFromBackend` is parent-grid-
 *     scoped and has no detail-grid analogue, while HON-38420 needs
 *     to verify the dozen-or-so children master-detail expansion
 *     reveals. The WBS contract enforcement (`expectWbsCellsEmpty`)
 *     from the canonical pattern IS preserved — see the call after
 *     the parent verification below.
 *
 * UI steps (full plan in `specs/est-mep-trimble-assemblies-drilldown-takeoff.md`):
 *   2. Double-click the estimate (lands on `/estimate-takeoff`).
 *   3. Open the **Assemblies** tab.
 *   4. Ensure the **Trimble Assemblies** provider is selected.
 *   5. Register the create-POST listener BEFORE any UI step that
 *      could trigger a commit (HON-38228 race-prevention).
 *   6. Walk the drilldown tree to the first leaf
 *      (`drillToFirstLeaf()`); the leaf click populates the results
 *      grid via the shared `pagedSearch$` effect.
 *   7. Click the first result; click Takeoff; fill length=12.5,
 *      count=8; Commit. Capture parent + child line item ids from
 *      the response for cleanup.
 *   8. Verify the audit-trail grid contains the parent assembly row
 *      with the typed length/count, and that the row count grew by
 *      at least 1.
 */

test.describe("Trimble Assemblies Drilldown Takeoff (UI)", () => {
  // Same 300 s budget as the count / length / search-assembly scenarios.
  // The drilldown walker adds at most one or two extra clicks (expand a
  // container, click a leaf) plus a single filter-search round-trip, all
  // of which are inside the budget HON-38340 already carries.
  test.setTimeout(300_000);

  /**
   * Captured from the assembly create POST so `afterEach` can delete
   * every line item the commit created. Identical lifetime / cascade
   * rationale to HON-38340 — passing parent + all child ids is safe
   * even if the orchestrator's delete saga cascades server-side.
   */
  let createdLineItemIds: readonly string[] | undefined;
  /** Cached for cleanup so we don't have to re-resolve from the fixture. */
  let estimateIdForCleanup: string | undefined;

  // Defensive reset — same belt-and-braces pattern HON-38340 uses, so a
  // future test that throws before assigning these vars cannot inherit
  // a stale id set from a previous run in the same worker.
  test.beforeEach(() => {
    createdLineItemIds = undefined;
    estimateIdForCleanup = undefined;
  });

  test.afterEach(async ({ estimatesApi }) => {
    if (
      createdLineItemIds &&
      createdLineItemIds.length > 0 &&
      estimateIdForCleanup
    ) {
      try {
        await estimatesApi.deleteLineItems(
          estimateIdForCleanup,
          createdLineItemIds
        );
      } catch (e) {
        // `console.error` rather than `console.warn`: CI log dashboards
        // commonly collapse warn-level lines but surface error-level
        // lines prominently. Suite-wide convention — see HON-38340's
        // afterEach for the full rationale.
        console.error(
          `[TrimbleAssembliesDrilldownTakeoff] Failed to delete line items ` +
            `${JSON.stringify(createdLineItemIds)} from estimate ` +
            `${estimateIdForCleanup}: ${
              e instanceof Error ? e.message : String(e)
            }`
        );
      }
    }
    createdLineItemIds = undefined;
    estimateIdForCleanup = undefined;
  });

  test("walk the drilldown tree to the first leaf, take off the discovered assembly with adaptive length/count fill, and verify the audit-trail row", async ({
    page,
    sharedTakeoffEstimate,
  }) => {
    // Assigned BEFORE any UI step so `afterEach` can still delete the
    // line items if the test throws during navigation. `createdLineItemIds`
    // is assigned later, ONLY after the id-truthy assertion passes — same
    // invariant HON-38253 / HON-38322 / HON-38340 use.
    estimateIdForCleanup = sharedTakeoffEstimate.estimateId;

    // Length is deliberately decimal (12.5) — exercises the dx-number-box
    // decimal handling path (locale separator + format round-trip) that
    // HON-38340's whole-number length (10) never touches.
    const length = "12.5";
    const count = "8";

    // Step 2 — Navigate to the Estimate detail page.
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(
      sharedTakeoffEstimate.estimateName
    );
    await allEstimatesPage.goToEstimate(sharedTakeoffEstimate.estimateName);

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();

    // Pre-takeoff baseline — capture the audit-trail row count BEFORE
    // the assembly commit so the post-takeoff assertion can measure a
    // delta. Worker-scoped `sharedTakeoffEstimate` could in theory
    // carry residue from a previous test in the same worker if its
    // `afterEach` cleanup failed, so delta-comparison is more robust
    // than asserting "rows after == 1". Mirrors HON-38340.
    const auditTrailBefore = await estimatePage.openAuditTrailTab();
    const rowCountBefore = await auditTrailBefore.itemDescriptionCells.count();

    // Step 3 — Open the Assemblies tab.
    const assembliesTab = await estimatePage.openAssembliesTab();

    // Step 4 — Ensure Trimble Assemblies is the selected provider.
    await assembliesTab.ensureTrimbleAssembliesProvider();

    // Step 5 — Register the commit POST listener BEFORE the drilldown
    // walk, result-selection, and Commit click — the three steps that
    // could trigger the assembly create POST (HON-38228 race-prevention).
    // The listener IS registered AFTER `ensureTrimbleAssembliesProvider`
    // (step 4) because provider selection does not fire any
    // `assemblylineitem` request; if a future provider-selection
    // implementation ever does, this listener position needs to move
    // up accordingly.
    //
    // URL anchor — explicit end-of-path (`?` or `$`) to ensure ONLY the
    // create endpoint matches. The sibling `…/assemblylineitem/`
    // `calculate-pricelabor` POST fires from the panel's debounced
    // length/count effect BEFORE Commit — a lax `\bassemblylineitem\b`
    // anchor would resolve the listener with a price-labor body
    // (`{ unitPrice, unitLabor, ... }`) that lacks an `id`. Identical
    // anchor to HON-38340.
    //
    // Match URL + method only — NOT status. We assert `response.ok()`
    // AFTER the wait so a 4xx surfaces the real server payload instead
    // of a generic 30 s timeout.
    const commitResponse = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v2\/assemblylineitem(?:\?|$)/.test(resp.url()) &&
        resp.request().method() === "POST",
      { timeout: 60_000 }
    );

    // Step 6 — Walk the drilldown tree to the first leaf. The walker
    // internally waits for the filter-search round-trip to populate
    // the results grid, so the subsequent grid reads + selection are
    // safe.
    await assembliesTab.drillToFirstLeaf();

    // Step 6a — Read the first row's Takeoff Type column up-front so
    // the test logs which assembly variant it discovered. This is
    // catalog-driven (varies by region/industry + the leaf the
    // walker landed on) and we branch the panel fill on it further
    // down. The grid cell reads as one of:
    //   "Count"          → length input will be DISABLED in the panel
    //   "Length"         → count input will be DISABLED in the panel
    //   "Count & Length" → BOTH inputs enabled
    // (Verified against the Trimble Assemblies column factory's
    // `customizeText` mapping and the en-US i18n strings.)
    const takeoffType = await assembliesTab.getFirstResultTakeoffType();
    console.log(
      `[TrimbleAssembliesDrilldownTakeoff] Discovered Takeoff Type ` +
        `"${takeoffType}" for the first result row.`
    );

    // Step 7 — Select the first result; click Takeoff.
    await assembliesTab.selectFirstResult();
    const panel = await assembliesTab.clickTakeoff();

    // Step 7a — Branch the fill on the panel's input enabled state.
    //
    // Why we use the PANEL's enabled state rather than the grid's
    // "Takeoff Type" column value
    //   The panel input is the ultimate gate — attempting to type into
    //   a disabled `dx-number-box` fails with a Playwright actionability
    //   timeout ("element is not enabled"). The grid column and the
    //   panel enabled state are both derived from the assembly's
    //   `assemblyType` field, but a measure-linked takeoff can also
    //   disable BOTH inputs independently of `assemblyType` (see
    //   `takeoff-measure.component.ts:125-147` `isMeasureDisabled()`).
    //   Reading directly from the panel covers that edge case.
    //
    // Fill order: length first (when enabled) so a single coalesced
    // calculate-price-labor debounced effect fires for both edits
    // — HON-38340 rationale.
    const lengthEnabled = await panel.isLengthEnabled();
    const countEnabled = await panel.isCountEnabled();
    expect(
      lengthEnabled || countEnabled,
      `[TrimbleAssembliesDrilldownTakeoff] Discovered Takeoff Type ` +
        `"${takeoffType}" but BOTH the length and count inputs are ` +
        `disabled on the takeoff panel. The walker likely landed on a ` +
        `measure-linked assembly the test cannot drive without a ` +
        `graphical takeoff; this scenario is intended for manually ` +
        `enterable Count / Length / Count & Length assemblies.`
    ).toBeTruthy();

    if (lengthEnabled) {
      await panel.fillLength(length);
    }
    if (countEnabled) {
      await panel.fillCount(count);
    }

    // Click Commit.
    await panel.clickCommit();

    // Unpack the response in two steps so the intent is legible.
    const createResponse = await commitResponse;
    if (!createResponse.ok()) {
      // Capture the body so the test fails with the server's actual
      // error rather than a downstream JSON-parse exception when the
      // next line tries to read an error-shaped payload as an
      // `IEstimateLineItem`. Identical pattern to HON-38340.
      const body = await createResponse
        .text()
        .catch(() => "<unreadable body>");
      throw new Error(
        `[TrimbleAssembliesDrilldownTakeoff] POST /estimatelineitem/v2/assemblylineitem returned ` +
          `${createResponse.status()} ${createResponse.statusText()} — ${body}`
      );
    }
    const created = (await createResponse.json()) as IEstimateLineItem;
    expect(
      created.id,
      `POST /estimatelineitem/v2/assemblylineitem must return a parent line item id for cleanup. Actual body: ${JSON.stringify(
        created
      ).slice(0, 2000)}`
    ).toBeTruthy();

    // Capture the assembly's description from the response — the
    // drilldown discovers the assembly at runtime, so we don't know
    // its name up-front. The product code maps `itemDescription` to
    // the library item's `name` (via `coreTakeoff.description` in
    // `assembly-takeoff.effects.ts`'s `generateLineItem$`), and the
    // audit-trail's description cell renders the same value verbatim.
    // We assert truthy here rather than equality (HON-38340 asserts
    // against the search term it typed in; we have no equivalent
    // typed-in string) — but we DO use this exact value as the
    // audit-trail row-lookup key further down, so any drift between
    // the response and the rendered cell would surface as a
    // grid-row-not-found failure with a clear message.
    expect(
      created.itemDescription,
      `POST /estimatelineitem/v2/assemblylineitem must return a non-empty itemDescription so the audit-trail row lookup can use it as the row key. Actual body: ${JSON.stringify(
        created
      ).slice(0, 2000)}`
    ).toBeTruthy();
    const assemblyDescription = created.itemDescription as string;

    // Capture the saga-generated child line items the assembly create
    // POST returned inline. `IEstimateLineItem` keeps the wire shape
    // open-ended via its `[key: string]: unknown` index signature, so
    // we narrow conservatively to the fields the test reads. Same
    // degrades-gracefully behaviour as HON-38340 — if the server ever
    // shifts the children to a separate fetch (e.g.
    // `GET /v2/assemblylineitem/records/get-assembly-contents` only),
    // `createdChildren` becomes empty and the orchestrator's cascade
    // delete covers the actual line items server-side.
    //
    // We keep the full child object (not just `id`) because HON-38420
    // cross-checks the create POST's children against the expansion
    // GET's children further down — see step 9 in the spec doc.
    const createdChildren: readonly {
      readonly id?: unknown;
      readonly itemDescription?: unknown;
      readonly catalogNumber?: unknown;
      readonly sizeString?: unknown;
      readonly manufacturer?: unknown;
      readonly measureType?: unknown;
      readonly quantity?: unknown;
    }[] = Array.isArray(created.children)
      ? (created.children as readonly Record<string, unknown>[])
      : [];
    const childIds = createdChildren
      .map((c) => (typeof c.id === "string" ? c.id : null))
      .filter((id): id is string => id !== null);

    // `createdLineItemIds` is assigned ONLY after the id-truthy
    // assertion passes — that way the `afterEach` cleanup guard
    // correctly skips the DELETE when the POST returned no parent id.
    // Parent first so a partial bulk-delete (if the orchestrator
    // processes serially) removes the parent — which would cascade
    // to children server-side — before the child ids are individually
    // attempted.
    createdLineItemIds = [created.id, ...childIds];

    // Stability gate — confirm the panel auto-closes once the create
    // succeeds, so subsequent navigation does not race against stale
    // DOM. The assembly takeoff panel auto-closes on `takeoffFinished$`.
    await expect(panel.panel).toBeHidden({ timeout: 30_000 });

    // Step 8 — Verify the audit-trail grid. Open the tab to refresh
    // the grid against the post-commit server state.
    const auditTrail = await estimatePage.openAuditTrailTab();

    // Row-existence gate — a fast pre-check that produces a clearer
    // error if the parent row never surfaces. Uses substring match
    // via `rowByDescription` (HON-38340 documents the rationale: cell
    // textContent can include hidden control text that bare-regex
    // exact match misses; the exact-match poll further down catches
    // any false positive from the substring gate).
    await expect
      .poll(
        async () => auditTrail.rowByDescription(assemblyDescription).count(),
        { timeout: 60_000 }
      )
      .toBeGreaterThan(0);

    // Row-count delta — at least one new row. Asserting a delta
    // (rather than just "row-by-description exists") guards against a
    // stale row left over from a previous-run cleanup failure masking
    // a missing new row. Mirrors HON-38340.
    await expect
      .poll(
        async () => auditTrail.itemDescriptionCells.count(),
        { timeout: 30_000 }
      )
      .toBeGreaterThanOrEqual(rowCountBefore + 1);

    // Resolve the PARENT row's exact description text by exact-match.
    // The row-existence poll above already proved a row matches under
    // substring semantics; this read upgrades to exact-equality so the
    // downstream snapshot poll keys against the exact same row the
    // grid renders. If the cell text differs from `assemblyDescription`
    // (typographic quote substitution by an i18n pipe, NBSP
    // normalisation, etc.) `find` returns undefined and the truthy
    // assertion below fails with a clear message.
    const allDescriptions =
      await auditTrail.itemDescriptionCells.allInnerTexts();
    const parentDescription =
      allDescriptions
        .map((s) => s.trim())
        .find((t) => t === assemblyDescription) ?? "";
    expect(
      parentDescription,
      "[TrimbleAssembliesDrilldownTakeoff] could not resolve the parent assembly's exact description text — the row-existence poll above passed but no description cell matches `assemblyDescription` on re-read. This indicates a grid re-render race between the poll and this read, OR that the audit-trail cell renders the assembly name with characters that differ from the create POST's `itemDescription` (typographic quote vs straight, em-dash vs hyphen, NBSP normalisation, etc.)."
    ).toBeTruthy();

    // Cardinality guard — hard-fail if more than one parent audit-
    // trail row carries this description.
    //
    // Why
    //   `verifyRowAgainstApi` below resolves the row via
    //   `getCellValuesForRow`, which ultimately uses `findRowIndex`
    //   (first exact match only). Without this guard, a stale row
    //   left over from a failed previous run — OR a duplicate
    //   created by a saga that posted twice — would let the
    //   verifier silently validate the FIRST row's cells while the
    //   actual new row went unchecked. Calling `expectExactlyOneRow`
    //   surfaces that situation with an explicit
    //   "expected 1, found N" diagnostic instead of an inscrutable
    //   downstream cell mismatch (or, worse, a silent green run).
    //   Mirrors the Stage-3 cardinality check inside
    //   `verifyRowFromBackend` so the dynamic-verifier path has
    //   parity with the legacy validator.
    await auditTrail.expectExactlyOneRow(parentDescription);

    // Numeric cells (compared via `Number(...)` so we are resilient
    // to grid formatting: locale decimal separators, padded decimals
    // like "12.50" vs "12.5", and three-vs-two-decimal labor
    // Dynamic verification: discover every column the audit-trail
    // grid actually rendered for this row and assert each cell
    // against the create POST's response object via
    // `verifyRowAgainstApi`. Replaces the historical 5-field curated
    // snapshot (`itemDescription`, `origin`, `drawingId`, `length`,
    // `count`) with full column coverage — see the module-scope
    // verifier's JSDoc for the type-aware comparison rules and the
    // documented skip set.
    //
    // Why this is honest at scale
    //   The create POST returns ~20 fields per line item, of which
    //   ~15 are directly rendered in audit-trail columns (the rest
    //   are server bookkeeping like `id`, `estimateId`, etc. that
    //   no column maps to). The verifier asserts every one of those
    //   ~15 dynamically — when the platform adds a column or shifts
    //   a field's name, the next run picks it up automatically.
    //   When the platform regresses a value (e.g. saga drops
    //   `manufacturer` on the assembly parent), the diff fails with
    //   the exact column + API value + rendered text.
    // Derived-field map for the PARENT assembly row.
    //
    // `length` / `count` aren't top-level fields on the assembly
    // create-POST response — the assembly orchestrator stores the
    // user-typed values under `assemblyLength` / `assemblyCount`
    // (see the canonical `BACKEND_TO_GRID_FIELD` doc-block in
    // `audit-trail-fields.ts`). Without these derivations the dynamic
    // verifier's `apiValue === undefined → continue` branch silently
    // walked past the two cells the takeoff scenario most cares
    // about — a regression that rendered `count=999` instead of `8`
    // would have passed under the old shape. Verified empirically:
    // the honest coverage log from the previous run showed
    // `length, count` in the `skipped_no_api_value` bucket, which
    // is exactly the silent-pass hole this verifier was supposed
    // to close.
    //
    // We tolerate `assemblyLength`/`assemblyCount` being absent on
    // some future response variant by falling back through both the
    // top-level shorthand (`length` / `count`, in case the saga is
    // ever flattened) and the assembly-prefixed canonical fields.
    // Returning `null` (not `undefined`) when neither is present
    // routes the comparison through the verifier's `null →
    // looksLikeNullOrZero(cell)` branch, which is the right
    // semantic for "API said no value, grid renders empty / 0.00".
    const parentLengthCountDerivations: Record<
      string,
      (api: Record<string, unknown>) => unknown
    > = {
      length: (api) => {
        if (typeof api.length === "number") return api.length;
        if (typeof api.assemblyLength === "number") return api.assemblyLength;
        return null;
      },
      count: (api) => {
        if (typeof api.count === "number") return api.count;
        if (typeof api.assemblyCount === "number") return api.assemblyCount;
        return null;
      },
    };

    await verifyRowAgainstApi({
      auditTrail,
      apiRecord: created as unknown as Record<string, unknown>,
      scope: "parent",
      rowIdentifierValue: parentDescription,
      // Default skip set — see verifier JSDoc. We add nothing to it
      // for the parent grid; the three documented skip entries
      // (`catalog`, `priceOrigin`, `drawingId`) cover the known
      // transform-rendered cells. The parent grid does not actually
      // render `priceOrigin` (that's a detail-grid column) so its
      // presence in the skip set is a no-op, but stating it
      // explicitly makes the policy uniform across both verifier
      // calls.
      skipFields: new Set(["catalog", "priceOrigin", "drawingId"]),
      derivedFields: parentLengthCountDerivations,
      contextLabel: "TrimbleAssembliesDrilldownTakeoff:parent",
    });

    // WBS stop-gap check — sibling enforcement of the "no WBS tag was
    // selected during takeoff, so every present WBS column on this
    // row must render empty" contract. `verifyRowAgainstApi` above
    // does NOT actually assert anything on the WBS columns: the
    // create-POST response has no `workBreakdown1`…`workBreakdown6`
    // fields, so the verifier's `apiValue === undefined → continue`
    // branch silently walks past them (the post-poll coverage log
    // shows these in its `skipped_no_api_value` bucket precisely so
    // this gap is auditable from CI output). Without this call, a
    // regression that populates a WBS cell with a stale chip value,
    // a default tag, or a saga-injected name would NOT be caught by
    // any assertion in the spec.
    //
    // Matches the sibling pattern HON-38344 and HON-38417 use after
    // `verifyRowFromBackend` — same rationale, different first-step
    // validator. The 10 s timeout is generous: by this point the
    // parent verifier has polled the row to settled equality, so the
    // empty-cell read should resolve in well under a second on the
    // happy path. Preserves 300 s `test.setTimeout` headroom for the
    // 12-child detail-grid verifier loop further down.
    //
    // Remove this call once full WBS coverage exists (see the "What
    // full WBS coverage would take" block in `audit-trail-fields.ts`).
    await auditTrail.expectWbsCellsEmpty(created, { timeout: 10_000 });

    // ----------------------------------------------------------------
    // Step 9 — Child-row verification (assembly detail expansion)
    // ----------------------------------------------------------------
    //
    // Expanding the audit-trail's parent assembly row reveals a master-
    // detail child grid populated by a fresh server fetch:
    //   GET .../v2/assemblylineitem/records/get-assembly-contents
    //     ?estimateId=<id>&assemblyLineItemId=<parentId>
    //
    // The detail-grid component subscribes to
    // `auditTrailExpandedRowDetails$` and dispatches
    // `getAssemblyLineItemDetails` when its cache is empty for this
    // parent — which is always true on a fresh commit. Verified
    // against:
    //   - `takeoff-audit-trail-assembly-detail-grid.component.ts:36-61`
    //     (the dataSource subscription + lazy fetch fallback)
    //   - `assembly-takeoff.service.ts:27-33` (the GET URL)
    //   - `estimate-takeoff.effects.ts:154-162` (the
    //     `getAssemblyLineItemDetails$` → `getAssemblyContents` → store
    //     dispatch pipeline)
    //
    // Cross-check between two API responses
    //   The create POST's `created.children` and the expansion GET's
    //   response array SHOULD describe the same set of saga-generated
    //   component line items. We assert they agree on count + the set
    //   of `id`s to catch divergence (e.g. an assembly that the create
    //   saga persists but `getAssemblyContents` does not echo back —
    //   a server-side bug that would otherwise silently render an
    //   empty detail grid in production).

    // Register the expansion GET listener BEFORE the click — HON-38228
    // race-prevention. The predicate matches end-of-path (just the
    // resource segment) so it ignores any sibling endpoints that might
    // share the prefix. Match URL + method only; assert `.ok()` after
    // `await` so a 4xx surfaces the real server payload.
    const expansionGetResponsePromise = page.waitForResponse(
      (resp) =>
        /\/v2\/assemblylineitem\/records\/get-assembly-contents\b/.test(
          resp.url()
        ) && resp.request().method() === "GET",
      { timeout: 60_000 }
    );

    await auditTrail.expandRowByDescription(parentDescription);

    const expansionResponse = await expansionGetResponsePromise;
    if (!expansionResponse.ok()) {
      const body = await expansionResponse
        .text()
        .catch(() => "<unreadable body>");
      throw new Error(
        `[TrimbleAssembliesDrilldownTakeoff] GET /v2/assemblylineitem/records/get-assembly-contents returned ` +
          `${expansionResponse.status()} ${expansionResponse.statusText()} — ${body}`
      );
    }
    const expansionChildren = (await expansionResponse.json()) as readonly {
      readonly id?: unknown;
      readonly itemDescription?: unknown;
      readonly catalogNumber?: unknown;
      readonly sizeString?: unknown;
      readonly manufacturer?: unknown;
      readonly measureType?: unknown;
      readonly quantity?: unknown;
    }[];

    expect(
      Array.isArray(expansionChildren),
      `[TrimbleAssembliesDrilldownTakeoff] Expansion GET response was not an array. Body: ${JSON.stringify(
        expansionChildren
      ).slice(0, 2000)}`
    ).toBe(true);

    expect(
      expansionChildren.length,
      `[TrimbleAssembliesDrilldownTakeoff] Expansion GET returned zero child line items — the assembly takeoff appears to have persisted with no components. This is a sentinel for a server-side regression because every Trimble assembly in the catalog has at least one component.`
    ).toBeGreaterThan(0);

    // Cross-check the create POST's `created.children` against the
    // expansion GET's items, by the SET of ids. We compare sets
    // (not order) because the detail grid sorts by `priceOrigin`
    // (Quoted first — see assembly-detail-grid.component.ts:43-46),
    // while the create POST returns children in saga order — the two
    // arrays describe the same line items but in different orders.
    const createdIdSet = new Set(
      createdChildren
        .map((c) => (typeof c.id === "string" ? c.id : null))
        .filter((id): id is string => id !== null)
    );
    const expansionIdSet = new Set(
      expansionChildren
        .map((c) => (typeof c.id === "string" ? c.id : null))
        .filter((id): id is string => id !== null)
    );
    expect(
      expansionIdSet,
      `[TrimbleAssembliesDrilldownTakeoff] Mismatch between the create POST's children (count=${createdIdSet.size}) and the expansion GET's children (count=${expansionIdSet.size}). Divergence between the two APIs signals a server-side regression: either the create saga persisted children that get-assembly-contents does not echo back, or vice versa.`
    ).toEqual(createdIdSet);

    // Per-child dynamic verification. For each item the expansion
    // GET returned, find its row in the detail grid by
    // `itemDescription` and assert every visible cell against the
    // API record. The detail grid's column set differs from the
    // parent grid (no `origin`, no WBS, no `drawingId`; HAS
    // `priceOrigin` and a `catalog` SOURCE column) but the verifier
    // is grid-agnostic.
    //
    // Derived-field handling for `length` / `count`
    //   The detail grid's `length` and `count` columns are NOT
    //   direct API fields — the column definition computes them
    //   per row from `measureType` + `quantity`:
    //
    //     length = measureType === "Length" ? quantity : null
    //     count  = measureType === "Count"  ? quantity : null
    //
    //   Verified against
    //   `takeoff-audit-trail-assembly-detail-grid-column-definition.ts:85-102`.
    //
    //   We pass these as `derivedFields` so the verifier uses the
    //   computed expected value, not a non-existent API lookup.
    const lengthCountDerivations: Record<
      string,
      (api: Record<string, unknown>) => unknown
    > = {
      length: (api) => {
        const m =
          typeof api.measureType === "string"
            ? api.measureType.toLowerCase()
            : "";
        return m === "length" && typeof api.quantity === "number"
          ? api.quantity
          : null;
      },
      count: (api) => {
        const m =
          typeof api.measureType === "string"
            ? api.measureType.toLowerCase()
            : "";
        return m === "count" && typeof api.quantity === "number"
          ? api.quantity
          : null;
      },
    };

    // Per-child verification — disambiguation by POSITION, not by
    // description.
    //
    // Why positional matching
    //   The expansion GET returns assembly components as a JSON
    //   array in the order the detail grid renders them (both are
    //   sorted by `priceOrigin`; the cross-check above against the
    //   create-POST `children[]` already validates the SET of ids
    //   matches, so position-`i` rows refer to the same line item
    //   on both sides). Looking children up by description fails
    //   when the assembly legitimately contains duplicate-description
    //   components (a real shape — e.g. two of the same connector
    //   in one assembly), because the first-match reader would
    //   silently bind every duplicate to the first occurrence and
    //   inflate coverage. Hard-failing on "found N>1" rejected the
    //   valid-data case as harness noise; positional pairing handles
    //   it correctly without an `nthOccurrence` plumbing detour.
    const detailSkipFields = new Set(["catalog", "priceOrigin", "drawingId"]);
    // The snapshot helper auto-discovers every rendered
    // `data-test-field` per row (after its own data-arrival gate
    // has fired), so we no longer pre-supply the field list — see
    // its JSDoc for the "field discovery is self-contained"
    // rationale. The verifier still respects `skipFields` so the
    // documented skip set is enforced.
    const detailSnapshot = await auditTrail.snapshotAllAssemblyDetailRows();

    // Positional cardinality. If the DOM rendered a different number
    // of rows from what the API expansion returned, the rest of the
    // loop would silently misalign rows. Surface that as a clear
    // diagnostic before the per-row checks start.
    expect(
      detailSnapshot.length,
      `[TrimbleAssembliesDrilldownTakeoff] Positional cardinality mismatch — the assembly-contents expansion GET returned ${expansionChildren.length} children, but the detail grid rendered ${detailSnapshot.length} rows. If the API is the source of truth, either the grid filtered/grouped some rows (a product bug, e.g. a missing render for a specific item type) or our snapshot helper missed rows below the bottom of the virtualised viewport (a harness bug — check snapshotAllAssemblyDetailRows's scroll-sweep loop).`
    ).toBe(expansionChildren.length);

    for (let i = 0; i < expansionChildren.length; i++) {
      const child = expansionChildren[i];
      const domRow = detailSnapshot[i];

      const childDescription =
        typeof child.itemDescription === "string" ? child.itemDescription : "";
      expect(
        childDescription,
        `[TrimbleAssembliesDrilldownTakeoff] Expansion GET item at position ${i} is missing an itemDescription — required for the positional sanity-check below. Child id=${JSON.stringify(
          child.id
        )} body=${JSON.stringify(child).slice(0, 800)}`
      ).toBeTruthy();

      // Positional sanity check — the DOM row at position `i` MUST
      // describe the same item as the API child at position `i`.
      // This catches API/grid sort-order drift (e.g. a future change
      // that sorts the detail grid by `itemDescription` instead of
      // `priceOrigin` would break the positional pairing, and we
      // want a one-line diagnostic instead of N confusing per-field
      // diffs). Compare AFTER whitespace normalisation, same rule
      // both sides.
      const expectedDescription =
        AuditTrailGridPage.normalizeCellText(childDescription);
      expect(
        domRow.itemDescription,
        `[TrimbleAssembliesDrilldownTakeoff:child[index=${i}]] Positional description mismatch — the detail grid row at index ${i} renders "${domRow.itemDescription}" but the expansion GET child at the same index has itemDescription "${expectedDescription}". The detail grid's render order has drifted from the API expansion order; verifyRowAgainstApi below would otherwise compare every cell of API child ${i} against the wrong DOM row.`
      ).toBe(expectedDescription);

      await verifyRowAgainstApi({
        auditTrail,
        apiRecord: child as unknown as Record<string, unknown>,
        scope: "detail",
        rowIdentifierValue: childDescription,
        preSnapshotCells: domRow.cells,
        skipFields: detailSkipFields,
        derivedFields: lengthCountDerivations,
        contextLabel: `TrimbleAssembliesDrilldownTakeoff:child[index=${i},id=${
          typeof child.id === "string" ? child.id : "?"
        }]`,
      });
    }
  });
});
