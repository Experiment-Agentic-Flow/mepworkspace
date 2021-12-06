import { Injectable } from '@angular/core';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable()
export class PricingResultsGridDistributorColumnDefinition {
  constructor() {}

  distributor(distributor: Distributor): MEPColumnOptions {
    return createColumnOptions({
      dataField: distributor.distributorId,
      caption: distributor.name,
      cssClass: 'distributorColumn',
    });
  }
}
