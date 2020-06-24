import { Injectable } from "@angular/core";

@Injectable()
export class SummaryConfig {
  production: boolean;
  summaryV2_URI: string;
  pricingUpdateURI: string;
}