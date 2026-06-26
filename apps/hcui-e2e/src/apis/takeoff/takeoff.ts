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
   * Maps a raw Topaz Discovery item to the `CreateComponentLineItemRequest`
   * payload shape the estimate line-item service expects. Replicates the
   * logic in `discoveryItemMapper.determinePriceLaborDetail` +
   * `TakeoffContentService.mapToEstimateLine` so the API-created line item
   * carries the same field values as one committed through the UI.
   *
   * Pricing precedence (mirrors `discovery-item.mapper.ts`):
   *   1. Traser contributor → `unitPrice`, `priceQuantity`
   *   2. Luckins contributor → `unitPrice` (overridden by Traser when present),
   *      `priceQuantity`, `laborHours`, `laborQuantity`, `laborValues`
   *   3. Accubid contributor → `laborHours`, `laborQuantity` (fallback when no
   *      Luckins labor data is available)
   *
   * ⚠ Drift risk — this mapper duplicates production logic. Re-validate
   * against the sources below whenever either file changes:
   *
   *   - `libs/shared/estimating/content-provider/topaz-component/data-access/
   *      src/lib/mappers/discovery-item.mapper.ts`
   *      (pricing/labor contributor precedence, contributor key names,
   *      `laborValues` key — currently `"Trimble Labor"`)
   *
   *   - `libs/hcui/takeoff/estimate/feature/src/lib/services/
   *      takeoff-content.service.ts`
   *      (field names in `CreateComponentLineItemRequest`, payload shape)
   *
   * Last verified: May 2026 (HON-38344 implementation probe run).
   */
  private mapDiscoveryItemToCreatePayload(
    item: Record<string, unknown>,
    estimateId: string,
    count: number
  ): Record<string, unknown> {
    const product = (item["product"] ?? {}) as Record<string, unknown>;
    const references = (item["references"] ?? {}) as Record<string, unknown>;
    const attributes = (item["attributes"] ?? {}) as Record<string, unknown>;
    const contributors = Array.isArray(item["contributors"])
      ? (item["contributors"] as Array<Record<string, unknown>>)
      : [];

    const traser = contributors.find((c) => c["provider"] === "traser");
    const traserPricing = traser
      ? (traser["pricing"] as Record<string, unknown> | undefined)
      : undefined;

    const luckins = contributors.find((c) => c["provider"] === "luckins");
    const luckinsPricing = luckins
      ? (luckins["pricing"] as Record<string, unknown> | undefined)
      : undefined;
    const luckinsLabor = luckins
      ? (luckins["labor"] as Record<string, unknown> | undefined)
      : undefined;

    const accubid = contributors.find((c) => c["provider"] === "accubid");
    const accubidData = accubid
      ? (accubid["data"] as Record<string, unknown> | undefined)
      : undefined;

    // Traser takes pricing precedence over Luckins (mirrors discovery-item.mapper.ts).
    const unitPrice = Number(
      traserPricing?.["list"] ?? luckinsPricing?.["list"] ?? 0
    );
    const priceQuantity = Number(
      traserPricing?.["uomQuantity"] ?? luckinsPricing?.["uomQuantity"] ?? 1
    );

    let laborHours = 0;
    let laborQuantity = 1;
    const laborValues: Record<string, number> = {};

    if (luckinsLabor) {
      const rates = Array.isArray(luckinsLabor["rates"])
        ? (luckinsLabor["rates"] as Array<Record<string, unknown>>)
        : [];
      const luckinsRate = rates.find((r) => r["type"] === "Luckins");
      if (luckinsRate) {
        const parsed = Number(luckinsRate["value"]);
        if (!isNaN(parsed)) {
          laborHours = parsed;
          // Key must be "Trimble Labor" — mirrors LaborUnits.TrimbleLabor from
          // `libs/shared/estimating/estimates/model/src/lib/models/labor-units.ts:2`.
          laborValues["Trimble Labor"] = laborHours;
        }
      }
      laborQuantity = Number(luckinsLabor["uomQuantity"] ?? 1);
    } else if (accubidData) {
      laborHours = Number(accubidData["accubidLabor"] ?? 0);
      laborQuantity = Number(accubidData["uomQuantity"] ?? 1);
    }

    return {
      estimateId,
      id: randomUUID(), // Idempotency key — server may assign its own id; use response .id for all downstream operations.
      quantity: count,
      wbsMetadata: {},
      catalog: "TopazComponent",
      catalogNumber:
        references["catalogNumber"] != null
          ? String(references["catalogNumber"])
          : undefined,
      itemDescription: String(product["name"] ?? ""),
      itemId: String(item["componentId"] ?? ""),
      itemType:
        product["type"] != null ? String(product["type"]) : undefined,
      measureType:
        attributes["measureType"] != null
          ? String(attributes["measureType"])
          : undefined,
      material:
        attributes["material"] != null
          ? String(attributes["material"])
          : undefined,
      installationType:
        product["installationType"] != null
          ? String(product["installationType"])
          : undefined,
      color:
        attributes["color"] != null ? String(attributes["color"]) : undefined,
      finish:
        attributes["finish"] != null ? String(attributes["finish"]) : undefined,
      manufacturer:
        product["manufacturerName"] != null
          ? String(product["manufacturerName"])
          : undefined,
      unitPrice,
      netPrice: unitPrice, // netPrice = unitPrice × discountMultiplier(1)
      priceQuantity,
      labor: laborHours,
      laborQuantity,
      laborValues,
      discountMultiplier: 1,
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
