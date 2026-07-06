import type { APIRequestContext } from "@playwright/test";
import { randomUUID } from "crypto";
import type {
  ICreateEstimateRequest,
  IEstimate,
  IEstimateLineItem,
} from "../../core/configuration/types";
import { Estimates } from "./estimates";
import { Takeoff } from "../takeoff/takeoff";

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
  private readonly takeoffApi: Takeoff;

  constructor(
    request: APIRequestContext,
    bearerToken: string,
    apiBaseUrl: string,
    topazDiscoveryBaseUrl: string
  ) {
    this.estimatesApi = new Estimates(request, bearerToken, apiBaseUrl);
    this.takeoffApi = new Takeoff(
      request,
      bearerToken,
      apiBaseUrl,
      topazDiscoveryBaseUrl
    );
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
    count: number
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

    const lineItem = await this.takeoffApi.takeoffTradeServiceItem(
      estimate.id,
      catalogNumber,
      count
    );

    return { estimate, lineItem };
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
