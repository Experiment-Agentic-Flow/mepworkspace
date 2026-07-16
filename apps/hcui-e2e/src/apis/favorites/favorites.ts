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
} from "../../core/configuration/types";

/**
 * Single source of truth for the description prefix used by THIS test
 * suite when creating run-scoped favourites lists. Specs MUST build
 * their list names by concatenating this prefix with `generateRunId()`
 * (e.g. `${FAVOURITE_LIST_DESCRIPTION_PREFIX}${generateRunId()}`), and
 * {@link Favorites.deleteRunCreatedListsForCurrentUser} filters its
 * delete sweep on the same prefix.
 *
 * Why this is an exported constant rather than a magic string in two
 * places
 *   The cleanup method and the spec's list-creation site form a
 *   prefix-contract: if either drifts, the cleanup silently stops
 *   matching the spec's lists and we leak residue in the dev tenant
 *   on every run. Importing both ends from the same symbol makes
 *   that drift a compile error.
 *
 * Why "FavouriteList-" (with the British "u") rather than
 * "FavoriteList-"
 *   The original HON-38428 spec used this spelling in its visible
 *   list names and the UI's Favourites tab is also spelled with the
 *   "u"; aligning the prefix with the UI text keeps the diagnostic
 *   logs (`[Favorites API] Pre-test reset … description="FavouriteList-…"`)
 *   visually consistent with what the tester sees in the headed
 *   browser.
 */
export const FAVOURITE_LIST_DESCRIPTION_PREFIX = "FavouriteList-";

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
  private readonly topazComponentDiscoveryBaseUrl: string;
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
    topazComponentDiscoveryBaseUrl: string,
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
    this.topazComponentDiscoveryBaseUrl = topazComponentDiscoveryBaseUrl.replace(/\/$/, "");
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
   * Add a Custom Library (ItemLibrary) item to an existing Favourites list.
   *
   * Custom Library items differ from assembly favourites in two key ways:
   *   1. No Topaz catalog search is needed — the item already exists in the
   *      List Management service with a known id from
   *      `CustomLibraries.createCountBasedCustomLibrary` (or `.addItem`).
   *   2. The `source` field is `"ItemLibrary"` (not `"Assemblies"`), which
   *      causes the HCUI Favourites tab to route the Takeoff click into
   *      `<mep-library-takeoff-panel>` via
   *      `FavoritesTabPage.clickTakeoffAsLibraryItem()` rather than the
   *      assembly panel.
   *
   * The `itemProps` payload mirrors the resolver default shape used by the
   * Item Library feature
   * (`libs/shared/estimating/content/item-library/feature/src/lib/services/`
   * `item-library-list-item.resolver.ts`). Only `measureType` is sent —
   * the remaining pricing / labor fields are resolved by the takeoff
   * orchestrator from the source catalog item at commit time.
   *
   * @param favoriteListId - ID of the favourites list to add the item to
   *   (from {@link createList}).
   * @param customLibraryItemId - ID of the Custom Library item in the List
   *   Management service (the `item.id` returned by
   *   `CustomLibraries.createCountBasedCustomLibrary`).
   * @param description - Human-readable item description. Should match
   *   the Custom Library item's `description` so the results grid in the
   *   Favourites tab and the audit-trail row display consistent text.
   * @param measureType - `"count"` (default) or `"length"`. Determines
   *   which input the Library Takeoff Panel exposes after the user clicks
   *   Takeoff in the Favourites tab.
   * @returns The created `IFavoriteListItem` from the content-list-manager
   *   POST response.
   */
  async addCustomLibraryItemById(
    favoriteListId: string,
    customLibraryItemId: string,
    description: string,
    measureType: "count" | "length" = "count"
  ): Promise<IFavoriteListItem> {
    if (!favoriteListId) {
      throw new Error(
        "[Favorites API] addCustomLibraryItemById requires a non-empty favoriteListId."
      );
    }
    if (!customLibraryItemId) {
      throw new Error(
        "[Favorites API] addCustomLibraryItemById requires a non-empty customLibraryItemId."
      );
    }
    const body = {
      description,
      sourceIdentifier: customLibraryItemId,
      // "ItemLibrary" is the Catalog.ItemLibrary enum value — mirrors the
      // CustomLibraries.ITEM_SOURCE constant. The string literal is used
      // here deliberately rather than importing from CustomLibraries so the
      // two API clients remain independent at the module level; the value
      // is a stable protocol constant (verified against
      // `libs/data-models/estimate-models/src/lib/models/catalog.ts`).
      source: "ItemLibrary" as const,
      itemProps: { measureType },
    };
    const url = this.listUrl(
      `/contentlist/lists/${encodeURIComponent(favoriteListId)}/items`
    );
    const response = await this.request.post(url, {
      headers: this.authHeaders,
      data: body,
    });
    await this.assertOk(
      response,
      `POST /contentlist/lists/${favoriteListId}/items (Custom Library item)`
    );
    const created = (await response.json()) as IFavoriteListItem;
    if (!created || typeof created.id !== "string" || created.id.length === 0) {
      throw new Error(
        `[Favorites API] POST /contentlist/lists/${favoriteListId}/items succeeded ` +
          `but returned no item id for Custom Library item "${description}". ` +
          `Response body: ${JSON.stringify(created)}`
      );
    }
    return created;
  }

  /**
   * Resolve a Trade Service catalog item by catalog number, then add it to
   * the supplied favourites list.
   *
   * Trade Service items in the NA Electrical context are served by the
   * **Topaz Component Discovery API** — a different host from the Topaz
   * Assemblies API:
   *
   *   Assemblies:  `https://stg-topaz.mepdevelopment.net/assembly/assemblies`
   *   Components:  `https://cloud.stage.api.trimblecloud.com/topaz/discovery/v3/componentSearches`
   *
   * Verified by intercepting page-level network requests during a live run of
   * `graphical-trade-service-takeoff.spec.ts` (2026-07-02): the UI sends
   *   `POST https://cloud.stage.api.trimblecloud.com/topaz/discovery/v3/componentSearches
   *   ?pageNumber=1&pageSize=100`
   * with body `{ filters: [{ property: "ContinentCode", values: ["NA"] },
   *   { property: "TradeDisciplines", values: ["Electrical"] }],
   *   search: { mode: "end", text: "TP7102" } }`.
   * The filter property names differ from the assembly search (`Continent` →
   * `ContinentCode`, `TradeDiscipline` → `TradeDisciplines`).
   *
   * Step 1 — Component search
   *   `POST https://cloud.stage.api.trimblecloud.com/topaz/discovery/v3/componentSearches
   *   ?pageNumber=1&pageSize=100` with the en-US Electrical NA filter set.
   *
   * Step 2 — First-result pick
   *   A catalog-number search ("TP7102") is deterministic. We take the first
   *   result and extract its `componentId`, which becomes `sourceIdentifier`.
   *   The component's product name is used as the list item `description`.
   *
   * Step 3 — Add to list
   *   `POST /contentlist/lists/{listId}/items` with
   *   `{ description, sourceIdentifier: componentId, source: "TradeService",
   *     itemProps: { measureType } }`.
   *
   * @param favoriteListId - The owning favourites list id (from
   *   {@link createList}).
   * @param catalogNumber - Catalog number to search (e.g. `"TP7102"`).
   * @param measureType - `"count"` (default) or `"length"`.
   * @returns The created `IFavoriteListItem`.
   */
  async addTradeServiceItemById(
    favoriteListId: string,
    catalogNumber: string,
    measureType: "count" | "length" = "count"
  ): Promise<IFavoriteListItem> {
    if (!favoriteListId) {
      throw new Error(
        "[Favorites API] addTradeServiceItemById requires a non-empty favoriteListId."
      );
    }
    if (!catalogNumber) {
      throw new Error(
        "[Favorites API] addTradeServiceItemById requires a non-empty catalogNumber."
      );
    }

    // The Topaz Component Discovery API is on a different origin from the
    // Topaz Assemblies API. Base URL is injected via the constructor so it
    // flows from the env JSON → IEnvironmentConfiguration → fixture guard
    // rather than being hardcoded here.
    const componentDiscoveryBase = this.topazComponentDiscoveryBaseUrl;
    const searchUrl =
      `${componentDiscoveryBase}/componentSearches` +
      `?pageNumber=1&pageSize=100`;

    const searchBody = {
      // Filter property names differ from the assembly search:
      //   "Continent" → "ContinentCode"
      //   "TradeDiscipline" → "TradeDisciplines"
      // Verified from live network capture.
      filters: [
        { property: "ContinentCode", values: ["NA"] },
        { property: "TradeDisciplines", values: ["Electrical"] },
      ],
      search: { mode: "end", text: catalogNumber },
    };

    // 60 s timeout — same rationale as `searchAssemblyByDescription`.
    const searchResponse = await this.request.post(searchUrl, {
      headers: this.topazHeaders,
      data: searchBody,
      timeout: 60_000,
    });
    await this.assertOk(searchResponse, `POST ${searchUrl}`);

    const parsed = (await searchResponse.json()) as Record<string, unknown>;
    if (!parsed || !Array.isArray(parsed["items"])) {
      throw new Error(
        `[Favorites API] Topaz component search returned a non-paged-shape body. ` +
          `Expected { totalItems, items }, got: ${JSON.stringify(parsed)}.`
      );
    }

    const items = parsed["items"] as Record<string, unknown>[];
    if (items.length === 0) {
      throw new Error(
        `[Favorites API] Topaz component search for "${catalogNumber}" returned 0 ` +
          `results. Verify the catalog number is correct and the Trade Service ` +
          `catalog is accessible on this environment.`
      );
    }

    // Take the first result — catalog-number searches are deterministic.
    // Extract `componentId` as the sourceIdentifier and use the product name
    // as the list item description so the Favourites tab results grid shows a
    // human-readable label rather than the catalog number.
    const firstItem = items[0];
    const componentId =
      typeof firstItem["componentId"] === "string"
        ? firstItem["componentId"]
        : undefined;

    if (!componentId) {
      throw new Error(
        `[Favorites API] Topaz component search for "${catalogNumber}" returned ` +
          `a row with no componentId field. Row: ${JSON.stringify(firstItem)}`
      );
    }

    // Prefer the full product name; fall back to componentName then catalog number.
    const productInfo = firstItem["product"] as Record<string, unknown> | undefined;
    const itemDescription =
      (typeof productInfo?.["name"] === "string" && productInfo["name"]) ||
      (typeof firstItem["componentName"] === "string" && firstItem["componentName"]) ||
      catalogNumber;

    const body = {
      description: itemDescription,
      sourceIdentifier: componentId,
      // "TopazComponent" is the Catalog.TopazComponent enum value and the
      // providerKey used by TrimbleLibraryContentProvider — the content
      // provider that LibraryTakeoffEffects.loadContent$ resolves when
      // the Favourites tab's onTakeoffClicked dispatches takeoffLibraryContent.
      // Contrast with addCustomLibraryItemById which uses "ItemLibrary" to
      // match ItemLibraryContentProvider.providerKey. Using "TradeService"
      // here would cause the effect to call
      // `providers.find(p => p.providerKey === "TradeService")` which returns
      // undefined — surfacing as a permanent spinner in #libraryTakeoffPanel.
      source: "TopazComponent" as const,
      itemProps: { measureType },
    };

    const url = this.listUrl(
      `/contentlist/lists/${encodeURIComponent(favoriteListId)}/items`
    );
    const response = await this.request.post(url, {
      headers: this.authHeaders,
      data: body,
    });
    await this.assertOk(
      response,
      `POST /contentlist/lists/${favoriteListId}/items (Trade Service item)`
    );

    const created = (await response.json()) as IFavoriteListItem;
    if (!created || typeof created.id !== "string" || created.id.length === 0) {
      throw new Error(
        `[Favorites API] POST /contentlist/lists/${favoriteListId}/items succeeded ` +
          `but returned no item id for Trade Service item "${catalogNumber}". ` +
          `Response body: ${JSON.stringify(created)}`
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
    // Explicit 60 s timeout per attempt — the Topaz catalog search routinely
    // exceeds Playwright's default 10 s `actionTimeout` on cold-start Stage
    // workers (empirically reproduced on the first HON-38428 run: a single
    // uncached search timed out at exactly 10 000 ms while the backend had
    // not yet returned). Matches the pattern HON-38421 / HON-38417 use on
    // `POST /estimateorchestrator/estimate` and other slow Platform Services
    // calls — when an upstream is documented as occasionally slow, set the
    // per-request timeout explicitly rather than relying on the test-level
    // `actionTimeout` ceiling.
    //
    // Up to 3 attempts with a 5 s back-off between retries. The Topaz
    // Azure Application Gateway returns 504 during cold-start warm-up; a
    // single retry typically succeeds once the upstream container is ready.
    const MAX_ATTEMPTS = 3;
    const RETRY_DELAY_MS = 5_000;
    let response: import("@playwright/test").APIResponse | undefined;
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      response = await this.request.post(url, {
        headers: this.topazHeaders,
        data: body,
        timeout: 60_000,
      });
      if (response.ok()) break;
      const status = response.status();
      // Retry only on gateway / server-overload errors. Auth failures (401),
      // not-found (404), bad-request (400), etc. are not transient and should
      // surface immediately so the caller sees the real error.
      const isTransient = status === 502 || status === 503 || status === 504;
      if (!isTransient || attempt === MAX_ATTEMPTS) break;
      console.warn(
        `[Favorites API] POST ${url} returned ${status} on attempt ${attempt}/${MAX_ATTEMPTS}. ` +
          `Retrying in ${RETRY_DELAY_MS / 1000} s…`
      );
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
    await this.assertOk(response!, `POST ${url}`);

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
   * Used by {@link deleteRunCreatedListsForCurrentUser} as the
   * pre-test reset source — the response is then filtered to the
   * run-prefix subset before deletion.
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
   * (`assertNonProdHost` in `fixtures/index.ts`). If you call this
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
   * Delete the **run-created** favourites lists owned by the
   * authenticated user under the configured region's category pair.
   * Used as the pre-test reset: each spec run starts from a known-
   * empty favourites state (with respect to lists this suite owns)
   * so the Estimate's Favourites tab does not surface residue from
   * a prior crashed run.
   *
   * **Scope**
   *   - Filtered by `[Estimating:Favorites, <region>]` so we never
   *     touch lists tagged for a different region or category.
   *   - Bearer-token scoping narrows the response to the CURRENT
   *     authenticated user's lists.
   *   - Filtered by description prefix
   *     {@link FAVOURITE_LIST_DESCRIPTION_PREFIX} so the sweep
   *     ONLY touches lists this suite created. Lists a human (or
   *     another tool) created against the same account with a
   *     different prefix are preserved.
   *   - Platform-seeded lists (`isSeeded: true`, e.g. "Trimble
   *     Recommendations - …") are skipped — they're prefix-mismatched
   *     anyway, but the explicit skip keeps the diagnostic separate
   *     from any future "is the prefix-filter the culprit?"
   *     investigation.
   *
   * **Why prefix-scoped, not "delete-everything-for-user"**
   *   Originally this was an unfiltered sweep modelled after the C#
   *   automation repo's `EstimationMEPTestFixture.ResetData()`.
   *   HON-38428 review caught the latent race: if `workers` is ever
   *   raised above 1 (forecast as execution-time grows) OR CI ever
   *   runs concurrent builds against the same automation user, the
   *   unfiltered sweep can delete a sibling worker's freshly-created
   *   list between create and select, producing flake nobody can
   *   reproduce locally. Prefix-scoping is the safest minimal-
   *   blast-radius fix: each run only manages the lists it labels
   *   as its own.
   *
   *   This deliberately diverges from the sibling C#-repo resets
   *   (Projects / Estimates / WBS / `Estimating:ItemLibrary`); when
   *   those are migrated to the same shape, this method becomes the
   *   reference implementation for the pattern.
   *
   * **Failure handling** — each list is deleted in its own try/catch
   * and a failed delete is logged at `error` level (not thrown), so a
   * single stale list with a permissions issue cannot block the rest
   * of the cleanup from running. The total residual count is logged
   * at the end so CI runs surface accumulating leakage if the test
   * suite is ever leaking lists faster than this method drains them.
   */
  async deleteRunCreatedListsForCurrentUser(): Promise<void> {
    const all = await this.listLists();

    // Skip system-seeded lists FIRST so the prefix-filter diagnostic
    // below cannot accidentally claim the platform recommendations
    // were "ignored by prefix" — they're a separate category of
    // skip (delete is API-forbidden, not policy-forbidden).
    //
    // The `isSeeded: true` rows are the platform-curated catalog
    // shortcuts (e.g. "Trimble Recommendations - Electrical",
    // "Trimble Recommendations - Mechanical") that the backend
    // mounts into every user's favourites tree but does NOT permit
    // deletion of — `DELETE /contentlist/lists/{id}` returns
    // `404 ListNotFound` for them (empirically reproduced on the
    // first HON-38428 run). The product UI mirrors this: the
    // per-row delete icon is disabled for `isSeeded: true` entries.
    //
    // Verified against
    // `libs/shared/content/list-management/model/src/lib/`
    // `content-list.model.ts:1-22` (the `isSeeded` field) and the
    // delete-icon visibility rule in the favourites UI tree
    // component.
    const userOwned = all.filter((list) => list.isSeeded !== true);
    const seededCount = all.length - userOwned.length;
    if (seededCount > 0) {
      console.log(
        `[Favorites API] Skipping ${seededCount} system-seeded favourites ` +
          `list(s) (isSeeded=true) during pre-test reset — these are ` +
          `platform-owned and cannot be deleted.`
      );
    }

    // Prefix-scope filter — the load-bearing piece. Only lists
    // whose `description` starts with the test-suite's run-prefix
    // are deleted. Human-curated lists, lists created by a future
    // sibling spec using a different prefix, or lists created by
    // a concurrent CI build sharing the same user (once `workers`
    // > 1) all survive untouched.
    //
    // Equality on the prefix is exact (`startsWith`), not a regex
    // — a regex would invite future maintainers to drop a `?` or
    // `.*` that re-broadens the sweep without anyone noticing.
    const runCreated = userOwned.filter((list) =>
      typeof list.description === "string" &&
      list.description.startsWith(FAVOURITE_LIST_DESCRIPTION_PREFIX)
    );
    const nonMatchingCount = userOwned.length - runCreated.length;
    if (nonMatchingCount > 0) {
      // Log at INFO (not WARN) — non-matching lists are normal in
      // shared dev tenants where humans curate their own favourites
      // against the same account. WARN here would be CI-dashboard
      // noise.
      console.log(
        `[Favorites API] Skipping ${nonMatchingCount} user-owned favourites ` +
          `list(s) whose description does not start with ` +
          `"${FAVOURITE_LIST_DESCRIPTION_PREFIX}" — these are outside this ` +
          `test suite's run-scope and are preserved.`
      );
    }

    if (runCreated.length === 0) {
      console.log(
        `[Favorites API] No run-created favourites lists found under ` +
          `category=[${Favorites.FAVORITES_CATEGORY}, ${this.region}] ` +
          `with prefix "${FAVOURITE_LIST_DESCRIPTION_PREFIX}" — nothing to reset.`
      );
      return;
    }
    let succeeded = 0;
    let failed = 0;
    for (const list of runCreated) {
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
      `[Favorites API] Pre-test reset for user's run-created favourites under ` +
      `category=[${Favorites.FAVORITES_CATEGORY}, ${this.region}] with prefix ` +
      `"${FAVOURITE_LIST_DESCRIPTION_PREFIX}" — ${succeeded} deleted, ` +
      `${failed} failed (out of ${runCreated.length} run-prefixed matches; ` +
      `${nonMatchingCount} prefix-mismatched and ${seededCount} seeded list(s) skipped).`;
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
