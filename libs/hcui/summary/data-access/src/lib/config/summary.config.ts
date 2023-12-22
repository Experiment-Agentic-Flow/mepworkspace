import { Injectable } from '@angular/core';

@Injectable()
export class SummaryDataAccessConfig {
  contentProcurementManagerURI: string;
  pricingUpdateHubConfig: { hubName: string; url: string };
}
