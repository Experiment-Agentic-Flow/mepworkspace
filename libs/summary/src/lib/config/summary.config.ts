import { Injectable } from "@angular/core";

@Injectable()
export class SummaryConfig {
  production: boolean;
  summaryURI: string;
  summaryV2_URI: string;
  pricingUpdateURI: string;

  useTakeoffV2: boolean;
}