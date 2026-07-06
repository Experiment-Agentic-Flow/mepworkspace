/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { APIRequestContext, APIResponse } from "@playwright/test";
import { randomUUID } from "crypto";
import type { IEstimateLineItem } from "../../core/configuration/types";

/**
 * API client for **Trade Service (TopazComponent) takeoff** operations.
 *
 * Responsibilities
 *   - Search the Topaz Discovery API for an ElectricalNA catalog item.
 *   - Map the discovery response to a `CreateComponentLineItemRequest` payload.
 *   - POST the payload to the Estimate Line Item service to create the line item.
 *
 * This consolidates the three-step flow that the UI performs via the Library
 * tab (search → select → Takeoff → fill count → Commit) into a single
 * {@link takeoffTradeServiceItem} call, allowing tests that want to seed an
 * audit-trail row to skip the UI entirely and focus on the feature under test.
 *
 * Two separate hosts are involved:
 *   - `topazDiscoveryBaseUrl` — Topaz Discovery API
 *     (`https://cloud.stage.api.trimblecloud.com/topaz/discovery`).
 *     Does NOT require the `x-application: mep` gateway header.
 *   - `apiBaseUrl` — MEP Platform Services
 *     (`https://stg-services.trimbleplatform.ninja`).
 *     Requires `x-application: mep`.
 *
 * Endpoint sources read directly from the product code:
 *   - Discovery search: `libs/shared/estimating/content-provider/topaz-component/
 *     feature/src/lib/search-config/source-filters/source-filter.factory.ts`
 *   - Line item create: `libs/hcui/takeoff/estimate/data-access/src/lib/services/
 *     estimate-line-item.service.ts`
 *   - Payload mapping: `libs/shared/estimating/content-provider/topaz-component/
 *     data-access/src/lib/mappers/discovery-item.mapper.ts` +
 *     `libs/hcui/takeoff/estimate/feature/src/lib/services/takeoff-content.service.ts`
 */
export class Takeoff {
  private readonly request: APIRequestContext;
  private readonly bearerToken: string;
  private readonly apiBaseUrl: string;
  private readonly topazDiscoveryBaseUrl: string;

  /** Path prefix for the estimate line-item microservice. */
  private readonly estimateLineItemPath = "/estimatelineitem";

  constructor(
    request: APIRequestContext,
    bearerToken: string,
    apiBaseUrl: string,
    topazDiscoveryBaseUrl: string
  ) {
    this.request = request;
    this.bearerToken = bearerToken;
    this.apiBaseUrl = apiBaseUrl.replace(/\/$/, "");
    this.topazDiscoveryBaseUrl = topazDiscoveryBaseUrl.replace(/\/$/, "");
  }

  // ---------------------------------------------------------------------------
  // Headers
  // ---------------------------------------------------------------------------

  /**
   * Auth headers for MEP Platform Services endpoints.
   * `x-application: mep` is required by the API Gateway routing layer.
   */
  private get authHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "Content-Type": "application/json",
      "x-application": "mep",
    };
  }

  /**
   * Auth headers for Topaz Discovery API calls.
   * The Topaz service accepts the same Bearer token but does NOT require
   * `x-application: mep` — mirrors the product interceptor header set.
   */
  private get topazHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "Content-Type": "application/json",
      Accept: "application/json, text/plain, */*",
    };
  }

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------

  /**
   * Creates a Trade Service (TopazComponent / ElectricalNA catalog) line item
   * on an estimate via API, bypassing the UI Library-tab flow.
   *
   * Internally this:
   *   1. Searches Topaz Discovery for `catalogNumber` using the ElectricalNA
   *      filter set (mirrors `SourceFilterFactory.getFilters(ElectricalNA)`).
   *   2. Maps the first result to a `CreateComponentLineItemRequest` (mirrors
   *      `discoveryItemMapper.determinePriceLaborDetail` +
   *      `TakeoffContentService.mapToEstimateLine`).
   *   3. POSTs to `/estimatelineitem/v1/{estimateId}/components/create`.
   *
   * The returned line item has `catalog: "TopazComponent"`, which the
   * audit-trail grid's i18n layer renders as `"Trade Service"`. Pass
   * `extraInvariants: { catalog: "Trade Service" }` when calling
   * `AuditTrailGridPage.verifyRowFromBackend` to match the grid rendering.
   *
   * @param estimateId - The owning estimate's id.
   * @param catalogNumber - The catalog number to search for (e.g. `"TP7102"`).
   * @param count - The quantity (count) to take off.
   */
  async takeoffTradeServiceItem(
    estimateId: string,
    catalogNumber: string,
    count: number
  ): Promise<IEstimateLineItem> {
    const item = await this.searchTopazDiscoveryItem(catalogNumber);
    const payload = this.mapDiscoveryItemToCreatePayload(item, estimateId, count);
    return this.createComponentLineItem(payload);
  }

  // ---------------------------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------------------------

  /**
   * Searches the Topaz Discovery API for an `ElectricalNA` catalog item
   * whose catalog number / name ends with `searchText`, and returns the
   * first result as a raw record. Throws if no items are found.
   *
   * The filter set (`ContinentCode: NA`, `TradeDisciplines: Electrical`)
   * mirrors `SourceFilterFactory.getFilters(TopazComponentProvider.ElectricalNA)`
   * in `libs/shared/estimating/content-provider/topaz-component/feature/
   * src/lib/search-config/source-filters/source-filter.factory.ts:50-57`.
   */
  private async searchTopazDiscoveryItem(
    searchText: string
  ): Promise<Record<string, unknown>> {
    const url = `${this.topazDiscoveryBaseUrl}/v3/componentSearches?pageNumber=1&pageSize=10`;
    const body = {
      filters: [
        { property: "ContinentCode", values: ["NA"] },
        { property: "TradeDisciplines", values: ["Electrical"] },
      ],
      search: { mode: "end", text: searchText },
    };
    const response = await this.request.post(url, {
      headers: this.topazHeaders,
      data: body,
      timeout: 30_000,
    });
    await this.assertOk(
      response,
      `POST /topaz/discovery/v3/componentSearches (search="${searchText}")`
    );
    const result = (await response.json()) as { items?: unknown[] };
    if (!Array.isArray(result.items) || result.items.length === 0) {
      throw new Error(
        `[Takeoff API] Topaz Discovery search returned no items for ` +
          `catalogNumber="${searchText}". Check that the item exists in the ` +
          `ElectricalNA catalog and that the Discovery API host is correct ` +
          `(current: ${this.topazDiscoveryBaseUrl}).`
      );
    }
    return result.items[0] as Record<string, unknown>;
  }

  /**
   * Maps a raw Topaz Discovery item to the minimal `CreateComponentLineItemRequest`
   * payload shape required to seed a valid Trade Service row in the audit trail.
   *
   * The replace workflow only needs the seeded row to exist and render in the
   * audit trail, so this mapper intentionally omits pricing/labor detail that
   * was previously used for richer setup assertions.
   */
  private mapDiscoveryItemToCreatePayload(
    item: Record<string, unknown>,
    estimateId: string,
    count: number
  ): Record<string, unknown> {
    const product = (item["product"] ?? {}) as Record<string, unknown>;
    const references = (item["references"] ?? {}) as Record<string, unknown>;
    const attributes = (item["attributes"] ?? {}) as Record<string, unknown>;

    return {
      estimateId,
      id: randomUUID(), // Idempotency key — server may assign its own id; use response .id for downstream operations.
      quantity: count,
      wbsMetadata: {},
      catalog: "TopazComponent",
      catalogNumber:
        references["catalogNumber"] != null
          ? String(references["catalogNumber"])
          : "",
      itemDescription: String(product["name"] ?? ""),
      itemId: String(item["componentId"] ?? ""),
      itemType:
        product["type"] != null ? String(product["type"]) : undefined,
      measureType:
        attributes["measureType"] != null
          ? String(attributes["measureType"])
          : "count",
      material:
        attributes["material"] != null
          ? String(attributes["material"])
          : undefined,
      installationType:
        product["installationType"] != null
          ? String(product["installationType"]) : undefined,
      color:
        attributes["color"] != null ? String(attributes["color"]) : undefined,
      finish:
        attributes["finish"] != null ? String(attributes["finish"]) : undefined,
      manufacturer:
        product["manufacturerName"] != null
          ? String(product["manufacturerName"])
          : undefined,
      discountMultiplier: 1,
      priceQuantity: 1,
      laborQuantity: 1,
      origin: "Manual",
    };
  }

  /**
   * POSTs a `CreateComponentLineItemRequest` payload to
   * `POST /estimatelineitem/v1/{estimateId}/components/create` and returns
   * the created {@link IEstimateLineItem}.
   */
  private async createComponentLineItem(
    payload: Record<string, unknown>
  ): Promise<IEstimateLineItem> {
    const estimateId = payload["estimateId"] as string;
    const url = `${this.apiBaseUrl}${this.estimateLineItemPath}/v1/${encodeURIComponent(estimateId)}/components/create`;
    const response = await this.request.post(url, {
      headers: this.authHeaders,
      data: payload,
      timeout: 60_000,
    });
    await this.assertOk(
      response,
      `POST ${this.estimateLineItemPath}/v1/${estimateId}/components/create`
    );
    return (await response.json()) as IEstimateLineItem;
  }

  /**
   * Asserts that the response has a 2xx status. Includes the response body
   * in the error message so failures point at the actual server payload
   * instead of just the status code.
   */
  private async assertOk(
    response: APIResponse,
    context: string
  ): Promise<APIResponse> {
    if (!response.ok()) {
      const body = await response.text().catch(() => "<unreadable body>");
      throw new Error(
        `[Takeoff API] ${context} failed with ` +
          `${response.status()} ${response.statusText()} — ${body}`
      );
    }
    return response;
  }
}
