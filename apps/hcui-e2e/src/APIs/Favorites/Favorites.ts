/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { APIRequestContext, APIResponse } from "@playwright/test";
import type {
  IAddFavoriteAssemblyRequest,
  ICreateFavoriteListRequest,
  IFavoriteList,
  IFavoriteListItem,
  ITopazAssembly,
  ITopazAssemblySearchResponse,
} from "../../Core/Configuration/types";

/**
 * API client for the **Favourites** content lists that surface in the
 * Estimate's Favourites tab.
 *
 * Surface mapping
 *   The favourites lists are user-owned `ContentList` resources hosted
 *   by the same MEP Platform Services origin (`/contentlistmanager`
 *   path prefix) that `CustomLibraries.ts` targets — only the
 *   categories differ:
 *
 *     Favourites      = ["Estimating:Favorites", <region>]
 *     Custom Library  = ["Estimating:ItemLibrary"]
 *
 *   Verified against
 *   `libs/shared/estimating/content/favorites/feature/src/feature-scope.ts:1`
 *   (`FEATURE_SCOPE_IDENTIFIER = "Estimating:Favorites"`) and the
 *   product-side
 *   `libs/shared/estimating/content-provider/favorite-lists/feature/src/lib/`
 *   `search-config/favorite-lists-search-config.factory.ts:21-48`
 *   (category list built as `[FAVORITES_CATEGORY, region]`).
 *
 * Why we need TWO endpoints to add an assembly
 *   The content-list-management backend rejects an item POST without a
 *   non-empty `sourceIdentifier` (`'Source Identifier' must not be
 *   empty.` — same shape as the `CustomLibraries` invariant). For a
 *   catalog assembly the `sourceIdentifier` is Topaz's `assemblyId`,
 *   which the UI knows because the user clicked a search result row.
 *   To replicate that path from API-only code we:
 *
 *     1. POST a search to Topaz's catalog endpoint
 *        (`POST {topazAssembliesUrl}/assemblies?api-version=3` with
 *        `{ filters: [Continent=NA, TradeDiscipline=Electrical],
 *           search: { mode: "end", text: "<description>" } }`).
 *     2. Pick the row whose `name` matches the requested description
 *        verbatim and extract `assemblyId` + `group`.
 *     3. POST the item to the favourites list with
 *        `{ description, sourceIdentifier: assemblyId,
 *          source: "Assemblies", itemProps: { itemType: group ?? "Assembly" } }`.
 *
 *   Step 3's body shape is verified against
 *   `libs/shared/estimating/content/favorites/feature/src/lib/services/`
 *   `favorites-list-item.resolver.ts:26-33`.
 *
 * Endpoints exercised:
 *   - `GET    /contentlist/lists?categories=...`               — list lists
 *   - `POST   /contentlist/lists`                              — create list
 *   - `POST   /contentlist/lists/{listId}/items`               — add item
 *   - `DELETE /contentlist/lists/{listId}`                     — delete list
 *   - `POST   {topazAssemblies}/assemblies?api-version=3`      — catalog
 *                                                                search
 *                                                                (resolve
 *                                                                assemblyId)
 *
 * Authentication mirrors `Estimates` / `CustomLibraries`: same Bearer
 * token from `.auth/ProjectOwner.json`, same `x-application: mep` header
 * on the content-list-management calls. Topaz accepts the same Bearer
 * token (no `x-application` header — confirmed by the product
 * interceptor at
 * `libs/shared/platform/mep-authenticate/data-access/src/lib/services/`
 * `httpintercept.service.ts:29-40`, which adds only `Authorization` and
 * `Accept-Language`).
 *
 * Two base URLs
 *   `apiBaseUrl` is the MEP Platform Services host (shared with
 *   `Estimates`/`CustomLibraries`); `topazAssembliesBaseUrl` is the
 *   Topaz catalog host. The split exists because the assembly search
 *   surface lives on a different origin from the list-management
 *   surface, even though both call shapes flow through the same
 *   authenticated session.
 */
export class Favorites {
  private readonly request: APIRequestContext;
  private readonly bearerToken: string;
  private readonly apiBaseUrl: string;
  private readonly topazAssembliesBaseUrl: string;
  private readonly region: string;

  /**
   * Path prefix for the List Management microservice. Mirrors the
   * `listManagementPath` field on {@link CustomLibraries} — the two
   * clients hit the same backend service through different category
   * filters, so the prefix is shared verbatim.
   */
  private readonly listManagementPath = "/contentlistmanager";

  /**
   * Category constant for user-owned Favourites lists. Verified against
   * `libs/shared/estimating/content/favorites/feature/src/feature-scope.ts:1`.
   *
   * The favourites search adapter
   * (`libs/shared/estimating/content-provider/favorite-lists/feature/`
   * `src/lib/search-config/favorite-lists-search-config.factory.ts:23`)
   * filters list lookups by `[FAVORITES_CATEGORY, region]` — so any list
   * created without BOTH categories will not surface in the Estimate's
   * Favourites tab. We always send both.
   */
  static readonly FAVORITES_CATEGORY = "Estimating:Favorites";

  /**
   * Provider key stamped on the item's `source` field so the
   * favourites takeoff flow routes the click to the Trimble Assemblies
   * code path. Mirrors `TOPAZ_ASSEMBLIES_PROVIDER_KEY = "Assemblies"`
   * in `libs/shared/estimating/content-provider/topaz-assemblies/`
   * `feature/src/lib/topaz-assemblies.tokens.ts`.
   */
  static readonly ASSEMBLY_SOURCE = "Assemblies" as const;

  constructor(
    request: APIRequestContext,
    bearerToken: string,
    apiBaseUrl: string,
    topazAssembliesBaseUrl: string,
    region: string
  ) {
    if (!region) {
      throw new Error(
        "[Favorites API] region argument is required — favourites lists are " +
          "filtered by `[Estimating:Favorites, <region>]`, so a list created " +
          "without the region category will not surface in the Estimate's " +
          "Favourites tab."
      );
    }
    this.request = request;
    this.bearerToken = bearerToken;
    // Strip trailing slashes so path concatenation is consistent with
    // sibling API clients.
    this.apiBaseUrl = apiBaseUrl.replace(/\/$/, "");
    this.topazAssembliesBaseUrl = topazAssembliesBaseUrl.replace(/\/$/, "");
    this.region = region;
  }

  /**
   * Common headers added to every POST / GET request against the
   * content-list-management surface. Matches the shape used by
   * `Estimates` / `CustomLibraries` — `x-application: mep` is required
   * for the gateway dispatch chain.
   */
  private get authHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "Content-Type": "application/json",
      "x-application": "mep",
    };
  }

  /**
   * Headers for DELETE requests. Mirrors `Estimates.deleteHeaders` and
   * `CustomLibraries.deleteHeaders`: no Content-Type because DELETE
   * carries no body.
   */
  private get deleteHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "x-application": "mep",
      Accept: "application/json, text/plain, */*",
    };
  }

  /**
   * Headers for Topaz catalog calls. The Topaz service sits behind the
   * same Trimble Identity gateway as Platform Services and accepts the
   * same Bearer token, but it does NOT honour `x-application: mep` —
   * see the product interceptor at
   * `libs/shared/platform/mep-authenticate/data-access/src/lib/services/`
   * `httpintercept.service.ts:29-40` which only stamps `Authorization`
   * and `Accept-Language` on outbound requests. Adding `x-application`
   * here would be harmless (Topaz ignores unknown headers) but the
   * inline list mirrors what the UI actually sends.
   */
  private get topazHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "Content-Type": "application/json",
      Accept: "application/json, text/plain, */*",
    };
  }

  /**
   * Build a list-management URL by combining the platform services base
   * + the `/contentlistmanager` prefix + the per-call path. Centralised
   * so a future host override (e.g. dedicated content-list-manager
   * subdomain) is a one-line change.
   */
  private listUrl(path: string): string {
    return `${this.apiBaseUrl}${this.listManagementPath}${path}`;
  }

  /**
   * Asserts that the response has a 2xx status and returns it. Mirrors
   * `Estimates.assertOk` / `CustomLibraries.assertOk` — includes the
   * server body in the failure message and surfaces the 401 hint so a
   * stale bearer triggers the `PLAYWRIGHT_FORCE_REAUTH=1` reflex rather
   * than a head-scratch.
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
        `[Favorites API] ${context} failed with status ${response.status()}: ${body}${hint}`
      );
    }
    return response;
  }

  /**
   * Create a top-level Favourites list under the
   * `[Estimating:Favorites, <region>]` category pair.
   *
   * `parentId: null` makes the list a top-level entry in the user's
   * Favourites section — mirrors the `parentId: null` the UI sends from
   * the "Create New list" dialog when "Add top level list" is checked
   * (see screenshot in the HON-38428 ticket).
   *
   * @param description — Human-readable list name (the user-facing
   *   label in the Favourites UI). Tests should use a unique-per-run
   *   suffix (e.g. `FavouriteList-<runId>`) so a residual list from a
   *   crashed prior run cannot collide with this one's create.
   */
  async createList(description: string): Promise<IFavoriteList> {
    const body: ICreateFavoriteListRequest = {
      categories: [Favorites.FAVORITES_CATEGORY, this.region],
      description,
      parentId: null,
    };
    const response = await this.request.post(
      this.listUrl("/contentlist/lists"),
      {
        headers: this.authHeaders,
        data: body,
      }
    );
    await this.assertOk(response, "POST /contentlist/lists");

    const created = (await response.json()) as IFavoriteList;
    if (!created || typeof created.id !== "string" || created.id.length === 0) {
      throw new Error(
        `[Favorites API] POST /contentlist/lists succeeded but returned no id. ` +
          `Response body: ${JSON.stringify(created)}`
      );
    }
    return created;
  }

  /**
   * Resolve a Trimble Assembly's catalog id by description, then add
   * the assembly to the supplied favourites list.
   *
   * Step 1 — Topaz catalog search
   *   `POST {topazAssembliesBaseUrl}/assemblies?pageNumber=1&pageSize=50
   *   &api-version=3` with the en-US Electrical NA filter set + the
   *   description as the search text (`{ mode: "end", text: <desc> }`).
   *   Returns up to 50 rows ordered by relevance.
   *
   * Step 2 — Exact-name match
   *   The search uses `mode: "end"` (substring at the END of the field)
   *   so a partial description like `"PVC in Slab - 3 #1"` will return
   *   multiple sibling SKUs. We pin the assembly to the row whose
   *   `name` equals the requested description verbatim — if more than
   *   one row matches verbatim (theoretically possible for a catalog
   *   bug) the FIRST one wins and a console.warn surfaces the
   *   ambiguity. If zero rows match we throw with a list of the
   *   candidate `name`s so the test failure points at the catalog drift.
   *
   * Step 3 — Add to list
   *   `POST /contentlist/lists/{listId}/items` with
   *   `{ description, sourceIdentifier: assemblyId, source: "Assemblies",
   *     itemProps: { itemType: group ?? "Assembly" } }`.
   *
   * @param listId — The owning favourites list id (from {@link createList}).
   * @param description — The assembly's catalog name. MUST match the
   *   Topaz catalog entry verbatim — typographic quote substitution,
   *   trailing whitespace, etc. will fail the exact-match step.
   */
  async addAssemblyByDescription(
    listId: string,
    description: string
  ): Promise<IFavoriteListItem> {
    if (!listId) {
      throw new Error(
        "[Favorites API] addAssemblyByDescription requires a non-empty listId."
      );
    }

    const match = await this.searchAssemblyByDescription(description);

    const itemProps = {
      // The favourites resolver
      // (`favorites-list-item.resolver.ts:30-33`) sets `itemType` from
      // the assembly's `group` field, falling back to the string
      // "Assembly" when `group` is empty or absent. Mirror that
      // fallback chain so the wire payload matches what the UI sends.
      itemType:
        typeof match.group === "string" && match.group.length > 0
          ? match.group
          : "Assembly",
    };
    const body: IAddFavoriteAssemblyRequest = {
      description,
      sourceIdentifier: match.assemblyId,
      source: Favorites.ASSEMBLY_SOURCE,
      itemProps,
    };
    const url = this.listUrl(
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

    const created = (await response.json()) as IFavoriteListItem;
    if (!created || typeof created.id !== "string" || created.id.length === 0) {
      throw new Error(
        `[Favorites API] POST /contentlist/lists/${listId}/items succeeded ` +
          `but returned no item id. Response body: ${JSON.stringify(created)}`
      );
    }
    return created;
  }

  /**
   * Search the Topaz Trimble Assemblies catalog for an exact-name
   * assembly. Returns the matching `ITopazAssembly` (the full row,
   * including `group` for the downstream `itemType` enrichment) or
   * throws with a list of candidate `name`s on miss.
   *
   * Why hard-coded `Continent: NA` + `TradeDiscipline: Electrical`
   *   These are the filters the HCUI app sends for the US/CA Electrical
   *   estimate the test user works against — verified at
   *   `libs/shared/estimating/content-provider/topaz-assemblies/`
   *   `feature/src/lib/search-config/content-filters/`
   *   `content-filter.factory.ts:11-21` for
   *   `TopazAssembliesProvider.ElectricalNA`. Without them the search
   *   would return a global catalog cross-section and the exact-name
   *   match would be ambiguous if any non-NA assembly shared the same
   *   name.
   *
   *   This is the same scope the favourites tab's takeoff flow expects:
   *   when the user later searches inside the Favourites tab, the
   *   filter chain is identical, so a row added under
   *   `[NA, Electrical]` here will surface for that same user there.
   *
   * Why `mode: "end"`
   *   The UI sends `mode: "end"` so a user typing "PVC in Slab" matches
   *   "1 1/2\" PVC in Slab - 3 #1 THHN Copper" (substring-at-end). We
   *   mirror the UI's mode so the search behaviour is identical to a
   *   real user's path; the exact-match check below pins us to the
   *   correct row regardless of how many siblings the substring catches.
   */
  async searchAssemblyByDescription(
    description: string
  ): Promise<ITopazAssembly> {
    const url =
      `${this.topazAssembliesBaseUrl}/assemblies` +
      `?pageNumber=1&pageSize=50&api-version=3`;
    const body = {
      filters: [
        { property: "Continent", values: ["NA"] },
        { property: "TradeDiscipline", values: ["Electrical"] },
      ],
      search: { mode: "end", text: description },
    };
    // Explicit 60 s timeout — the Topaz catalog search routinely exceeds
    // Playwright's default 10 s `actionTimeout` on cold-start Stage
    // workers (empirically reproduced on the first HON-38428 run: a
    // single uncached search timed out at exactly 10 000 ms while the
    // backend had not yet returned). Matches the pattern HON-38421 /
    // HON-38417 use on `POST /estimateorchestrator/estimate` and other
    // slow Platform Services calls — when an upstream is documented
    // as occasionally slow, set the per-request timeout explicitly
    // rather than relying on the test-level `actionTimeout` ceiling.
    const response = await this.request.post(url, {
      headers: this.topazHeaders,
      data: body,
      timeout: 60_000,
    });
    await this.assertOk(response, `POST ${url}`);

    const parsed = (await response.json()) as ITopazAssemblySearchResponse;
    if (!parsed || !Array.isArray(parsed.items)) {
      throw new Error(
        `[Favorites API] Topaz assembly search returned a non-paged-shape body. ` +
          `Expected { totalItems, items }, got: ${JSON.stringify(parsed)}.`
      );
    }

    const exactMatches = parsed.items.filter((row) => row.name === description);
    if (exactMatches.length === 0) {
      const candidateNames = parsed.items.slice(0, 10).map((r) => `"${r.name}"`);
      throw new Error(
        `[Favorites API] Topaz assembly search for "${description}" matched ` +
          `${parsed.items.length} row(s) on substring but ZERO on exact name. ` +
          `Candidate names (first 10): [${candidateNames.join(", ")}]. ` +
          `The Topaz catalog may have renamed this assembly — verify in the ` +
          `Assemblies tab UI and update the test's expected description.`
      );
    }
    if (exactMatches.length > 1) {
      // Multiple verbatim matches is a catalog bug, not a test bug —
      // log loudly and proceed with the first match so the spec still
      // completes. The downstream audit-trail assertion will catch
      // any take-off-side divergence if the wrong row was picked.
      console.warn(
        `[Favorites API] Topaz catalog returned ${exactMatches.length} rows ` +
          `with the exact name "${description}". Using the first match. ` +
          `assemblyIds: [${exactMatches.map((r) => r.assemblyId).join(", ")}].`
      );
    }
    return exactMatches[0];
  }

  /**
   * List every Favourites list owned by the authenticated user, scoped
   * to the configured region's category pair.
   *
   * The endpoint is filtered by both `Estimating:Favorites` AND the
   * region so the response only contains user-owned favourites for the
   * matching region — not Trimble Recommendations (a different category
   * pair) or favourites tagged for a different region. Bearer-token
   * scoping further narrows the response to the test user's own lists.
   *
   * Used by {@link deleteAllListsForCurrentUser} as the pre-test reset
   * source — the response IS the list of lists to delete.
   */
  async listLists(): Promise<readonly IFavoriteList[]> {
    const params = new URLSearchParams();
    // The product code's `FavoriteListsSearchConfigFactory` builds the
    // categories array as `[FAVORITES_CATEGORY, region]`, and the
    // List Management backend filters by the INTERSECTION when more
    // than one `categories` param is supplied. So we send both — the
    // resulting list is exactly the set of lists that surface in the
    // user's Favourites tab for this estimate's region.
    params.append("categories", Favorites.FAVORITES_CATEGORY);
    params.append("categories", this.region);
    const url = this.listUrl(`/contentlist/lists?${params.toString()}`);
    const response = await this.request.get(url, { headers: this.authHeaders });
    await this.assertOk(
      response,
      `GET /contentlist/lists?categories=Estimating:Favorites&categories=${this.region}`
    );
    const parsed = (await response.json()) as unknown;
    if (!Array.isArray(parsed)) {
      throw new Error(
        "[Favorites API] GET /contentlist/lists returned a non-array body " +
          `(typeof=${typeof parsed}). The endpoint contract may have changed.`
      );
    }
    return parsed as readonly IFavoriteList[];
  }

  /**
   * Delete a single Favourites list by id. The List Management service
   * cascades the delete to the list's items, so callers do not need to
   * walk the items collection first.
   *
   * **No in-class prod guard.** Same architecture decision as
   * `Estimates.deleteAllEstimatesForProject` / `CustomLibraries.deleteList`
   * — the non-prod-host check lives in the fixture layer
   * (`assertNonProdHost` in `Fixtures/index.ts`). If you call this
   * method from a utility script outside the fixture graph you MUST
   * gate it on the host check yourself.
   */
  async deleteList(listId: string): Promise<void> {
    if (!listId) {
      throw new Error("[Favorites API] deleteList requires a non-empty listId.");
    }
    const url = this.listUrl(
      `/contentlist/lists/${encodeURIComponent(listId)}`
    );
    const response = await this.request.delete(url, {
      headers: this.deleteHeaders,
    });
    await this.assertOk(response, `DELETE /contentlist/lists/${listId}`);
  }

  /**
   * Delete EVERY favourites list owned by the authenticated user under
   * the configured region's category pair. Used as the pre-test reset:
   * each spec run starts from a known-empty favourites state so the
   * Estimate's Favourites tab does not surface residue from a prior
   * crashed run.
   *
   * **Scope guarantees**
   *   - Filtered by `[Estimating:Favorites, <region>]` so we never
   *     touch lists tagged for a different region or category.
   *   - Bearer-token scoping ensures the reset only acts on the
   *     CURRENT user's lists — other users sharing the same dev
   *     account or other automation runs against the same env are
   *     unaffected.
   *
   * **Failure handling**: each list is deleted in its own try/catch
   * and a failed delete is logged at `error` level (not thrown), so a
   * single stale list with a permissions issue cannot block the rest
   * of the cleanup from running. The total residual count is logged
   * at the end so CI runs surface accumulating leakage if the user's
   * favourites are ever growing unbounded.
   */
  async deleteAllListsForCurrentUser(): Promise<void> {
    const all = await this.listLists();

    // Skip system-seeded lists. The `isSeeded: true` rows are the
    // platform-curated catalog shortcuts (e.g. "Trimble
    // Recommendations - Electrical", "Trimble Recommendations -
    // Mechanical") that the backend mounts into every user's
    // favourites tree but does NOT permit deletion of — `DELETE
    // /contentlist/lists/{id}` returns `404 ListNotFound` for them
    // (empirically reproduced on the first HON-38428 run). The
    // product UI mirrors this: the per-row delete icon is disabled
    // for `isSeeded: true` entries. Filtering them here keeps the
    // reset noise-free AND aligns the test's contract with the
    // user's intent — the ticket asks to "delete all the lists in
    // the favouritelists of that user", and the seeded
    // recommendations are NOT user-owned (they are platform-owned
    // and surfaced TO the user).
    //
    // Verified against
    // `libs/shared/content/list-management/model/src/lib/`
    // `content-list.model.ts:1-22` (the `isSeeded` field) and the
    // delete-icon visibility rule in the favourites UI tree
    // component.
    const deletable = all.filter((list) => list.isSeeded !== true);
    const seededCount = all.length - deletable.length;
    if (seededCount > 0) {
      console.log(
        `[Favorites API] Skipping ${seededCount} system-seeded favourites ` +
          `list(s) (isSeeded=true) during pre-test reset — these are ` +
          `platform-owned and cannot be deleted.`
      );
    }

    if (deletable.length === 0) {
      console.log(
        `[Favorites API] No user-deletable favourites lists found under ` +
          `category=[${Favorites.FAVORITES_CATEGORY}, ${this.region}] — nothing to reset.`
      );
      return;
    }
    let succeeded = 0;
    let failed = 0;
    for (const list of deletable) {
      try {
        await this.deleteList(list.id);
        succeeded++;
      } catch (e) {
        failed++;
        console.error(
          `[Favorites API] Failed to delete favourites list id="${list.id}" ` +
            `description="${list.description}": ${
              e instanceof Error ? e.message : String(e)
            }`
        );
      }
    }
    const summary =
      `[Favorites API] Pre-test reset for user's favourites under category=` +
      `[${Favorites.FAVORITES_CATEGORY}, ${this.region}] — ${succeeded} deleted, ` +
      `${failed} failed (out of ${deletable.length} user-deletable matches; ` +
      `${seededCount} seeded list(s) skipped).`;
    if (failed > 0) {
      // Promote the summary to error level when ANY individual delete
      // failed so a CI log dashboard collapsing log-level lines still
      // surfaces partial-reset failures.
      console.error(summary);
    } else {
      console.log(summary);
    }
  }
}
