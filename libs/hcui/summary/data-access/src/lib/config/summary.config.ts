import { Injectable } from '@angular/core';

@Injectable()
export class SummaryDataAccessConfig {
  production: boolean;
  summaryV2_URI: string;
  pricingUpdateURI: string;
  estimateLineItemURI: string;
  estimateLineItemURIV2: string;
  contentProcurementManagerURI: string;
}
