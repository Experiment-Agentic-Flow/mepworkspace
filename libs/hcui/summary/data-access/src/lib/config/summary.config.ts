import { Injectable } from "@angular/core";

@Injectable()
export class SummaryDataAccessConfig {
  production: boolean;
  summaryV2_URI: string;
  pricingUpdateURI: string;
  summaryV3_URI: string;
}