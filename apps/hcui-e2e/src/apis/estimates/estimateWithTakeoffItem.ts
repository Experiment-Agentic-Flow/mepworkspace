import type { APIRequestContext, APIResponse } from "@playwright/test";
import { randomUUID } from "crypto";
import type {
  ICreateEstimateRequest,
  IEstimate,
  IEstimateLineItem,
} from "../../core/configuration/types";
import { Estimates } from "./estimates";

export interface IEstimateWithTakeoffItem {
  readonly estimate: IEstimate;
  readonly lineItem: IEstimateLineItem;
}

/**
 * Test helper that creates a fresh estimate and seeds it with a Trade Service
 * line item in a single helper call.
 */
export class EstimateWithTakeoffItem {
  private readonly estimatesApi: Estimates;
  private readonly request: APIRequestContext;
  private readonly bearerToken: string;
  private readonly apiBaseUrl: string;
  private readonly topazDiscoveryBaseUrl: string;

  constructor(
    request: APIRequestContext,
    bearerToken: string,
    apiBaseUrl: string,
    topazDiscoveryBaseUrl: string
  ) {
    this.estimatesApi = new Estimates(request, bearerToken, apiBaseUrl);
    this.request = request;
    this.bearerToken = bearerToken;
    this.apiBaseUrl = apiBaseUrl.replace(/\/$/, "");
    this.topazDiscoveryBaseUrl = topazDiscoveryBaseUrl.replace(/\/$/, "");
  }

  async createEstimateWithTradeServiceItem(
    estimateName: string,
    projectId: string,
    projectName: string,
    licenseId: string,
    customerForestId: string,
    industry: string,
    region: string,
    catalogNumber: string,
    count: number,
    continentCode: string = "NA",
    tradeDiscipline: string = "Electrical"
  ): Promise<IEstimateWithTakeoffItem> {
    const estimate = await this.estimatesApi.createEstimate(
      this.buildCreateEstimateRequest(
        estimateName,
        projectId,
        projectName,
        licenseId,
        customerForestId,
        industry,
        region
      )
    );

    const lineItem = await this.takeoffTradeServiceItem(
      estimate.id,
      catalogNumber,
      count,
      continentCode,
      tradeDiscipline
    );

    return { estimate, lineItem };
  }
  // a public wrapper around the existing private takeoff logic, exposed only so the test can add additional items to the same estimate
  async takeoffTradeServiceItemIntoEstimate(
    estimateId: string,
    catalogNumber: string,
    count: number,
    continentCode: string = "NA",
    tradeDiscipline: string = "Electrical"
  ): Promise<IEstimateLineItem> {
    return this.takeoffTradeServiceItem(
      estimateId,
      catalogNumber,
      count,
      continentCode,
      tradeDiscipline
    );
  }

  private async takeoffTradeServiceItem(
    estimateId: string,
    catalogNumber: string,
    count: number,
    continentCode: string,
    tradeDiscipline: string
  ): Promise<IEstimateLineItem> {
    const item = await this.searchTopazDiscoveryItem(catalogNumber, continentCode, tradeDiscipline);
    const payload = this.mapDiscoveryItemToCreatePayload(item, estimateId, count);
    return this.createComponentLineItem(payload);
  }

  private async searchTopazDiscoveryItem(
    searchText: string,
    continentCode: string,
    tradeDiscipline: string
  ): Promise<Record<string, unknown>> {
    // Support both config shapes:
    //  - https://.../topaz/discovery
    //  - https://.../topaz/discovery/v3
    const componentSearchBase = /\/v\d+$/i.test(this.topazDiscoveryBaseUrl)
      ? this.topazDiscoveryBaseUrl
      : `${this.topazDiscoveryBaseUrl}/v3`;
    const url = `${componentSearchBase}/componentSearches?pageNumber=1&pageSize=10`;
    const body = {
      filters: [
        { property: "ContinentCode", values: [continentCode] },
        { property: "TradeDisciplines", values: [tradeDiscipline] },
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
      `POST ${url} (search="${searchText}")`
    );
    const result = (await response.json()) as { items?: unknown[] };
    if (!Array.isArray(result.items) || result.items.length === 0) {
      throw new Error(
        `[EstimateWithTakeoffItem] Topaz Discovery search returned no items for ` +
          `catalogNumber="${searchText}". Check the item exists and the Discovery host.`
      );
    }
    return result.items[0] as Record<string, unknown>;
  }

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
      id: randomUUID(),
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

  private async createComponentLineItem(
    payload: Record<string, unknown>
  ): Promise<IEstimateLineItem> {
    const estimateId = payload["estimateId"] as string;
    const url = `${this.apiBaseUrl}/estimatelineitem/v1/${encodeURIComponent(
      estimateId
    )}/components/create`;
    const response = await this.request.post(url, {
      headers: this.authHeaders,
      data: payload,
      timeout: 60_000,
    });
    await this.assertOk(
      response,
      `POST /estimatelineitem/v1/${estimateId}/components/create`
    );
    return (await response.json()) as IEstimateLineItem;
  }

  private get authHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "Content-Type": "application/json",
      "x-application": "mep",
    };
  }

  private get topazHeaders(): Record<string, string> {
    // Note: Topaz Discovery (Trimble Cloud) accepts the same MEP-issued
    // Bearer token used for platform API calls in this test environment.
    // This helper intentionally re-uses the MEP bearer token when calling
    // Topaz Discovery endpoints. See docs/architecture/auth.md for rationale.
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "Content-Type": "application/json",
      Accept: "application/json, text/plain, */*",
    };
  }

  private async assertOk(
    response: APIResponse,
    context: string
  ): Promise<APIResponse> {
    if (!response.ok()) {
      const body = await response.text().catch(() => "<unreadable body>");
      throw new Error(
        `[EstimateWithTakeoffItem] ${context} failed with ` +
          `${response.status()} ${response.statusText()} — ${body}`
      );
    }
    return response;
  }

  private buildCreateEstimateRequest(
    estimateName: string,
    projectId: string,
    projectName: string,
    licenseId: string,
    customerForestId: string,
    industry: string,
    region: string
  ): ICreateEstimateRequest {
    return {
      transactionId: randomUUID(),
      correlationId: randomUUID(),
      isNewProject: false,
      projectId,
      projectName,
      trimbleConnectLicenseId: licenseId,
      customerForestId,
      options: { bidBreakdownsFeatureFlag: false },
      newEstimate: {
        name: estimateName,
        estimateid: "",
        estimatorName: "Playwright",
        industry,
        region,
        laborUnits: "Trimble Labor",
        availableLaborUnits: ["Trimble Labor"],
        mcaaLaborChosen: false,
        currency: "USD",
        status: "Draft",
        measurementSystem: "US customary units (feet, inches)",
        dueDate: null,
        version: 2,
        isDeleted: false,
        isModelBased: false,
        contentLanguage: "en",
        physicalDrawings: [],
        projectName,
      },
    };
  }
}
