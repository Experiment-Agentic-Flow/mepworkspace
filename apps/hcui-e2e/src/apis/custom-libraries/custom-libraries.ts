/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { APIRequestContext, APIResponse } from "@playwright/test";
import { randomUUID } from "crypto";
import type {
  ICreateCustomLibraryItemRequest,
  ICreateCustomLibraryListRequest,
  ICustomLibraryItem,
  ICustomLibraryList,
} from "../../core/configuration/types";

/**
 * Partial `itemProps` overrides accepted by {@link CustomLibraries.addItem}
 * and {@link CustomLibraries.createCountBasedCustomLibrary}.
 *
 * `measureType` is intentionally omitted — the count/length discriminator
 * is controlled by the calling helper, not the caller, so a spec that
 * uses `createCountBasedCustomLibrary` cannot accidentally produce a
 * length-based item via overrides. Every other `itemProps` field is
 * optional so tests can pass realistic catalog values (catalogNumber,
 * size, unitPrice, laborHours, etc.) without restating the full
 * resolver-default block.
 */
export type CustomLibraryItemPropsOverrides = Partial<
  Omit<ICreateCustomLibraryItemRequest["itemProps"], "measureType">
>;

/**
 * API client for the Custom Library resource hierarchy
 * (`POST /contentlistmanager/contentlist/lists` and friends).
 *
 * The Custom Library is a folder / item-list / item hierarchy hosted by the
 * **List Management** microservice. That service lives at
 * `${platformServicesUrl}/contentlistmanager` — i.e. the SAME MEP Platform
 * Services origin (`https://<env>-services.trimbleplatform.ninja`) that
 * powers Estimates and Projects, just with a different path prefix.
 * Verified via `libs/shared/content/list-management/tokens.ts`:
 *
 *   ```ts
 *   factory: () => `${serviceHostOverrideURI || platformServicesURI}/contentlistmanager`
 *   ```
 *
 * No new env-config field is needed for HON-38417 — the fixture reuses
 * `estimatesApiBaseUrl` and this client appends the `/contentlistmanager`
 * path on every call.
 *
 * Endpoints exercised (HON-38417 baseline; not the full set):
 *   - `POST   /contentlist/lists`                                — create list
 *   - `POST   /contentlist/lists/{listId}/items`                 — add item
 *   - `GET    /contentlist/lists?categories=...`                 — list lists
 *   - `DELETE /contentlist/lists/{listId}`                        — delete list
 *
 * Authentication mirrors {@link ../Estimates/Estimates.Estimates}: same
 * Bearer token from `.auth/ProjectOwner.json`, same `x-application: mep`
 * header. The List Management service participates in the same gateway
 * dispatch chain, so the header must be present or some routes 404.
 */
export class CustomLibraries {
  private readonly request: APIRequestContext;
  private readonly bearerToken: string;
  private readonly apiBaseUrl: string;

  /**
   * Path prefix for the List Management microservice. Composed once in the
   * constructor (`apiBaseUrl + "/contentlistmanager"`) so the per-call URL
   * builders stay legible.
   *
   * Why this is `private readonly` (instance) and not `static readonly`
   * alongside the domain constants below: this property is the
   * INFRASTRUCTURE routing prefix and mirrors the pattern used by the
   * sibling `Estimates.ts` client (`estimateDataPath`,
   * `takeoffOrchestratorPath`) where the same instance-property shape is
   * load-bearing for the JSDoc-documented "future host override is a
   * one-line change" extension point. The `CUSTOM_LIBRARY_CATEGORY` and
   * `ITEM_SOURCE` constants below are intentionally STATIC because they
   * are PROTOCOL invariants — values consumed by callers as
   * `CustomLibraries.CUSTOM_LIBRARY_CATEGORY` (no instance required) and
   * which cannot vary per environment, deployment, or override. The
   * asymmetry is deliberate: paths follow the sibling client; protocol
   * constants are exposed statically.
   */
  private readonly listManagementPath = "/contentlistmanager";

  /**
   * Category constant for user-owned Custom Library lists. Verified against
   * `libs/shared/estimating/content-provider/item-library/feature/src/lib/`
   * `search-config/item-library-search-config.factory.ts` line 25 — the
   * search adapter filters list lookups by this category, so any list
   * created under a different category will not surface in the Items-tab
   * "Custom Library" provider search.
   *
   * Exposed as `static readonly` (rather than instance-private like
   * `listManagementPath`) because it is a protocol invariant — see the
   * note on `listManagementPath` above for the full asymmetry rationale.
   */
  static readonly CUSTOM_LIBRARY_CATEGORY = "Estimating:ItemLibrary";

  /**
   * `source` value stamped on items so the audit-trail Source column
   * renders "Custom Library" via the
   * `apps/hcui/src/assets/i18n/en-US.json` → `"CustomLibrary": "Custom Library"`
   * mapping. Matches `Catalog.ItemLibrary` in
   * `libs/data-models/estimate-models/src/lib/models/catalog.ts`.
   *
   * Exposed as `static readonly` for the same protocol-invariant reason as
   * `CUSTOM_LIBRARY_CATEGORY` — see the `listManagementPath` block above.
   */
  static readonly ITEM_SOURCE = "ItemLibrary";

  constructor(
    request: APIRequestContext,
    bearerToken: string,
    apiBaseUrl: string
  ) {
    this.request = request;
    this.bearerToken = bearerToken;
    // Strip trailing slash so path concatenation is consistent with
    // sibling API clients (Projects / Estimates).
    this.apiBaseUrl = apiBaseUrl.replace(/\/$/, "");
  }

  /**
   * Common headers added to every POST / GET request. Matches the
   * Estimates client's `authHeaders` shape so the gateway dispatches the
   * request correctly — `x-application: mep` is required.
   */
  private get authHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "Content-Type": "application/json",
      "x-application": "mep",
    };
  }

  /**
   * Headers for DELETE requests. Mirrors `Estimates.deleteHeaders`: no
   * Content-Type because DELETE carries no body.
   */
  private get deleteHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "x-application": "mep",
      Accept: "application/json, text/plain, */*",
    };
  }

  /**
   * Build a full URL by combining the platform services base + the list
   * management prefix + the per-call path. Centralised so a future host
   * override (e.g. dedicated content-list-manager subdomain) is a one-line
   * change.
   */
  private url(path: string): string {
    return `${this.apiBaseUrl}${this.listManagementPath}${path}`;
  }

  /**
   * Asserts that the response has a 2xx status and returns it. Mirrors
   * `Estimates.assertOk` — includes the server body in the failure
   * message and surfaces the 401 hint so a stale bearer triggers the
   * `PLAYWRIGHT_FORCE_REAUTH=1` reflex rather than a head-scratch.
   */
  private async assertOk(
    response: APIResponse,
    context: string
  ): Promise<APIResponse> {
    if (!response.ok()) {
      const body = await response.text().catch(() => "<unreadable body>");
      const hint =
        response.status() === 401
          ? "\n[Hint] Bearer token has expired or the session was invalidated server-side. " +
            "Delete .auth/ProjectOwner.json and re-run, or set PLAYWRIGHT_FORCE_REAUTH=1."
          : "";
      throw new Error(
        `[CustomLibraries API] ${context} failed with status ${response.status()}: ${body}${hint}`
      );
    }
    return response;
  }

  /**
   * Create a top-level Custom Library list. The `categories` array is fixed
   * to `["Estimating:ItemLibrary"]` so the resulting list is searchable via
   * the Items-tab "Custom Library" provider; `parentId: null` makes the list
   * a top-level entry rather than a child of an existing folder.
   *
   * @param description — Human-readable list name (the user-facing label
   *   in the Custom Library UI). Tests should prefix with `E2E-CustomLibrary-`
   *   so {@link deleteResidualLists} can recognise them as test artefacts.
   */
  async createList(description: string): Promise<ICustomLibraryList> {
    const body: ICreateCustomLibraryListRequest = {
      categories: [CustomLibraries.CUSTOM_LIBRARY_CATEGORY],
      description,
      parentId: null,
    };
    const response = await this.request.post(this.url("/contentlist/lists"), {
      headers: this.authHeaders,
      data: body,
    });
    await this.assertOk(response, "POST /contentlist/lists");

    const created = (await response.json()) as ICustomLibraryList;
    if (!created || typeof created.id !== "string" || created.id.length === 0) {
      throw new Error(
        `[CustomLibraries API] POST /contentlist/lists succeeded but returned no id. ` +
          `Response body: ${JSON.stringify(created)}`
      );
    }
    return created;
  }

  /**
   * Add a count- or length-based item to an existing Custom Library list.
   *
   * The `itemProps` payload mirrors the front-end resolver's defaults
   * (`ItemLibraryListItemResolver.resolveNewItem()` — see
   * `libs/shared/estimating/content/item-library/feature/src/lib/services/`
   * `item-library-list-item.resolver.ts`). Callers can override any subset
   * of the resolver defaults via `itemPropsOverrides` to inject realistic
   * catalog values (catalogNumber, size, unitPrice, laborHours, etc.) so
   * the audit-trail row produced by takeoff carries meaningful column
   * values rather than empty / zero defaults.
   *
   * `measureType` is NOT overridable through `itemPropsOverrides` (the
   * type excludes it) because the count/length discriminator is the
   * dedicated `measureType` parameter — letting a caller smuggle a
   * different value through the overrides bag would diverge the field
   * from the helper's contract.
   *
   * `source` is stamped explicitly with `"ItemLibrary"` (the
   * `Catalog.ItemLibrary` enum value) so the audit-trail Source column
   * renders "Custom Library" rather than falling back to the list's
   * source — the source value is what the cell-template's source-label
   * mapper reads.
   *
   * @param listId — The owning list's id (from {@link createList}).
   * @param description — The catalog-visible item description. Becomes the
   *   `itemDescription` value on the resulting audit-trail row.
   * @param measureType — `"count"` or `"length"`. Drives which input
   *   (Count or Length) the Library takeoff side-panel exposes when a user
   *   selects this item.
   * @param itemPropsOverrides — Optional partial override of the resolver
   *   defaults. Any field omitted falls back to the resolver default
   *   listed in the body below. The override merge is shallow — entire
   *   `itemProps` is rebuilt from `{ ...defaults, ...overrides,
   *   measureType }` so `measureType` always wins regardless of override
   *   key ordering.
   */
  async addItem(
    listId: string,
    description: string,
    measureType: "count" | "length",
    itemPropsOverrides?: CustomLibraryItemPropsOverrides
  ): Promise<ICustomLibraryItem> {
    if (!listId) {
      throw new Error(
        "[CustomLibraries API] addItem requires a non-empty listId."
      );
    }
    // Mirror `ItemLibraryListItemResolver.resolveNewItem()` exactly so
    // an override-free call produces the same payload a UI-created item
    // would carry. Each field's role is documented inline because the
    // backend rejects shape changes (missing keys etc.) and a future
    // contributor needs to know what's safe to drop.
    const defaultItemProps = {
      catalogNumber: "",
      material: "",
      manufacturer: "",
      itemType: "",
      size: "",
      unitPrice: 0.0,
      discountMultiplier: 1.0,
      netPrice: 0.0,
      priceQuantity: 1,
      laborHours: 0.0,
      laborQuantity: 1,
      labor2Hours: 0.0,
      labor3Hours: 0.0,
      necaNormal: 0.0,
      necaDifficult: 0.0,
      necaVeryDifficult: 0.0,
    } as const;
    const body: ICreateCustomLibraryItemRequest = {
      description,
      source: CustomLibraries.ITEM_SOURCE,
      // Fresh UUID per item — the backend validator rejects a missing /
      // blank `sourceIdentifier` with `'Source Identifier' must not be
      // empty.` (HTTP 400) even though the TypeScript ContentListItem
      // model marks the field optional. Empirically discovered on the
      // first HON-38417 run: see the JSDoc on
      // `ICreateCustomLibraryItemRequest.sourceIdentifier` for the
      // rationale on why a fresh UUID is safe (the takeoff flow uses
      // `item.id`, not `sourceIdentifier`, for non-favorites results).
      sourceIdentifier: randomUUID(),
      itemProps: {
        ...defaultItemProps,
        ...(itemPropsOverrides ?? {}),
        // `measureType` is intentionally spread LAST so a caller cannot
        // override the helper's count/length contract by smuggling a
        // value through `itemPropsOverrides`. The
        // `CustomLibraryItemPropsOverrides` type already omits this key,
        // but the runtime guard makes the invariant load-bearing rather
        // than purely type-system advisory.
        measureType,
      },
    };
    const url = this.url(
      `/contentlist/lists/${encodeURIComponent(listId)}/items`
    );
    const response = await this.request.post(url, {
      headers: this.authHeaders,
      data: body,
    });
    await this.assertOk(
      response,
      `POST /contentlist/lists/${listId}/items`
    );

    const created = (await response.json()) as ICustomLibraryItem;
    if (!created || typeof created.id !== "string" || created.id.length === 0) {
      throw new Error(
        `[CustomLibraries API] POST /contentlist/lists/${listId}/items succeeded ` +
          `but returned no item id. Response body: ${JSON.stringify(created)}`
      );
    }
    return created;
  }

  /**
   * Convenience wrapper: create a list whose `description` is `name`, then
   * add a single count-based item inside it (also named `name`) with the
   * supplied `itemPropsOverrides`. Returns both the list and the item so
   * callers can both search for the item in the UI and clean up the list
   * afterwards.
   *
   * Why list-name == item-name
   *   The HON-38417 UI flow searches by description: Step 5 enters the
   *   created Custom Library name into the Items-tab search, the Custom
   *   Library provider returns the matching list's items, and Step 6
   *   selects "the first result". Naming the item the same as the list
   *   guarantees the single created item is the first (and only) result
   *   regardless of how the provider orders results — and side-steps the
   *   need to invent two unrelated names for a one-list / one-item
   *   scenario.
   *
   * @param name — Shared description used for both the list and its
   *   single item. Tests should pass `E2E-CustomLibrary-<runId>` so
   *   {@link deleteResidualLists} can recognise residual artefacts.
   * @param itemPropsOverrides — Optional realistic catalog values
   *   (catalogNumber, size, unitPrice, laborHours, etc.) — passed
   *   through to {@link addItem}. Omit to fall back to the resolver
   *   defaults (all-zero pricing, empty catalogNumber/size/etc.).
   */
  async createCountBasedCustomLibrary(
    name: string,
    itemPropsOverrides?: CustomLibraryItemPropsOverrides
  ): Promise<{
    list: ICustomLibraryList;
    item: ICustomLibraryItem;
  }> {
    return this.createCustomLibraryWithItem(name, "count", itemPropsOverrides);
  }

  /**
   * Convenience wrapper: create a list whose `description` is `name`, then
   * add a single length-based item inside it (also named `name`) with the
   * supplied `itemPropsOverrides`. Returns both the list and the item so
   * callers can both search for the item in the UI and clean up the list
   * afterwards.
   *
   * Mirrors {@link createCountBasedCustomLibrary} exactly — the only
   * difference is the `measureType: "length"` passed to the shared
   * {@link createCustomLibraryWithItem} helper, which causes the
   * Library Takeoff side-panel to mount the Length input instead of
   * the Count input when a user selects this item.
   *
   * @param name — Shared description used for both the list and its
   *   single item. Tests should pass `E2E-CL-Length-<runId>`
   *   so {@link deleteResidualLists} can recognise residual artefacts.
   * @param itemPropsOverrides — Optional realistic catalog values
   *   (catalogNumber, size, unitPrice, laborHours, etc.) — passed
   *   through to {@link addItem}. Omit to fall back to the resolver
   *   defaults (all-zero pricing, empty catalogNumber/size/etc.).
   */
  async createLengthBasedCustomLibrary(
    name: string,
    itemPropsOverrides?: CustomLibraryItemPropsOverrides
  ): Promise<{
    list: ICustomLibraryList;
    item: ICustomLibraryItem;
  }> {
    return this.createCustomLibraryWithItem(name, "length", itemPropsOverrides);
  }

  /**
   * Generalised create helper shared by the count-based and length-based
   * scenarios. Kept private because every call site goes through the
   * dedicated public convenience wrappers
   * ({@link createCountBasedCustomLibrary} /
   * {@link createLengthBasedCustomLibrary}) — exposing it publicly would
   * invite test authors to invent a second naming scheme (different list /
   * item descriptions) which the search step does not support.
   *
   * @remarks Each new `measureType` MUST be exposed through a dedicated
   *   named public wrapper (e.g. `createAreaBasedCustomLibrary`) with a
   *   matching `deleteResidualLists` prefix. Do NOT call this method
   *   directly from test code.
   *   Prefix isolation rule (Shwetha Devarajan, HON-38418 review): each
   *   wrapper's `deleteResidualLists` prefix MUST NOT be a `startsWith`-
   *   prefix of any other wrapper's prefix — in either direction. This
   *   prevents cross-spec residual cleanup collisions when multiple specs
   *   run sequentially under the same test user.
   *   Current prefixes:
   *     count-based  → `"E2E-CustomLibrary-"`
   *     length-based → `"E2E-CL-Length-"`
   */
  private async createCustomLibraryWithItem(
    name: string,
    measureType: "count" | "length",
    itemPropsOverrides?: CustomLibraryItemPropsOverrides
  ): Promise<{ list: ICustomLibraryList; item: ICustomLibraryItem }> {
    const list = await this.createList(name);
    try {
      const item = await this.addItem(
        list.id,
        name,
        measureType,
        itemPropsOverrides
      );
      return { list, item };
    } catch (e) {
      // Best-effort cleanup of the orphan list so a failed add-item
      // does not leave residual lists accumulating across runs.
      try {
        await this.deleteList(list.id);
      } catch (cleanupErr) {
        console.error(
          `[CustomLibraries API] Failed to clean up orphan list ${list.id} after ` +
            `addItem failure: ${
              cleanupErr instanceof Error
                ? cleanupErr.message
                : String(cleanupErr)
            }`
        );
      }
      throw e;
    }
  }

  /**
   * List every Custom Library list owned by the authenticated user. Used by
   * {@link deleteResidualLists} for the test's residual-cleanup step.
   *
   * The endpoint is filtered by `categories=Estimating:ItemLibrary` so the
   * response only contains user-owned lists — not Trimble Library
   * (`TRIMBLE_LIBRARY` category) or assembly-library lists. Bearer-token
   * scoping further narrows the response to the test user's own lists.
   */
  async listLists(): Promise<readonly ICustomLibraryList[]> {
    const params = new URLSearchParams();
    params.append("categories", CustomLibraries.CUSTOM_LIBRARY_CATEGORY);
    const url = this.url(`/contentlist/lists?${params.toString()}`);
    const response = await this.request.get(url, { headers: this.authHeaders });
    await this.assertOk(
      response,
      "GET /contentlist/lists?categories=Estimating:ItemLibrary"
    );
    const parsed = (await response.json()) as unknown;
    if (!Array.isArray(parsed)) {
      throw new Error(
        "[CustomLibraries API] GET /contentlist/lists returned a non-array body " +
          `(typeof=${typeof parsed}). The endpoint contract may have changed.`
      );
    }
    return parsed as readonly ICustomLibraryList[];
  }

  /**
   * Delete a Custom Library list. The List Management service cascades the
   * delete to the list's items, so callers do not need to walk the items
   * collection first.
   *
   * **No in-class prod guard.** Same architecture decision as
   * `Estimates.deleteAllEstimatesForProject` — the non-prod-host check
   * lives in the fixture layer (`assertNonProdHost` in
   * `fixtures/index.ts`). If you call this method from a utility script
   * outside the fixture graph you MUST gate it on the host check yourself.
   */
  async deleteList(listId: string): Promise<void> {
    if (!listId) {
      throw new Error(
        "[CustomLibraries API] deleteList requires a non-empty listId."
      );
    }
    const url = this.url(
      `/contentlist/lists/${encodeURIComponent(listId)}`
    );
    const response = await this.request.delete(url, {
      headers: this.deleteHeaders,
    });
    await this.assertOk(response, `DELETE /contentlist/lists/${listId}`);
  }

  /**
   * Delete every Custom Library list whose `description` starts with the
   * supplied prefix. Used at the top of each HON-38417 test to clean up
   * residual lists from prior failed runs that did not reach the
   * `afterEach` cleanup.
   *
   * **Failure handling**: each list is deleted in its own try/catch and a
   * failed delete is logged at `error` level (not thrown), so a single
   * stale list with permissions issues cannot block the rest of the
   * cleanup from running. The total residual count is logged at the end
   * so CI runs surface accumulating leakage if the suffix matching ever
   * goes wrong.
   *
   * **Safety**: prefix matching is the only filter. A typo in `namePrefix`
   * that produces a short / empty string would match every list the user
   * owns and delete the lot — guard against that empirically by rejecting
   * a `namePrefix` shorter than 4 characters. (The prefix the test
   * actually uses is `"E2E-CustomLibrary-"`; 4 is comfortably under that
   * but catches accidental empties / single-char passes.)
   */
  async deleteResidualLists(namePrefix: string): Promise<void> {
    if (!namePrefix || namePrefix.length < 4) {
      throw new Error(
        `[CustomLibraries API] deleteResidualLists rejected unsafe namePrefix ` +
          `"${namePrefix}" (must be at least 4 characters). A short prefix risks ` +
          `matching every list the user owns.`
      );
    }
    const all = await this.listLists();
    const residuals = all.filter(
      (l) => typeof l.description === "string" && l.description.startsWith(namePrefix)
    );
    if (residuals.length === 0) {
      console.log(
        `[CustomLibraries API] No residual Custom Library lists matched prefix ` +
          `"${namePrefix}" — nothing to clean up.`
      );
      return;
    }
    let succeeded = 0;
    let failed = 0;
    for (const list of residuals) {
      try {
        await this.deleteList(list.id);
        succeeded++;
      } catch (e) {
        failed++;
        console.error(
          `[CustomLibraries API] Failed to delete residual list id="${list.id}" ` +
            `description="${list.description}": ${
              e instanceof Error ? e.message : String(e)
            }`
        );
      }
    }
    // Promote the summary line to `console.error` when any individual
    // delete failed so a CI log dashboard that surfaces error-level
    // lines (collapsing warn / log by default) still shows the
    // human-readable "X deleted, Y failed of Z" tally — the line
    // that makes partial cleanup failure obvious at a glance. The
    // per-list failures already log at `console.error` above; without
    // this branching the aggregate tally would hide beneath them in
    // a collapsed log group. When `failed === 0` the summary stays
    // at `console.log` so a happy-path run does not emit spurious
    // error-level noise.
    const summary =
      `[CustomLibraries API] Residual cleanup for prefix "${namePrefix}" — ` +
      `${succeeded} deleted, ${failed} failed (out of ${residuals.length} matches).`;
    if (failed > 0) {
      console.error(summary);
    } else {
      console.log(summary);
    }
  }
}
