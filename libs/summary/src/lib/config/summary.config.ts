import { Injectable } from "@angular/core";

@Injectable()
export class SummaryConfig {
  production: boolean;
  summaryURI: string;
  pricingUpdateURI: string;
}