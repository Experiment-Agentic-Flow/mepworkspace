import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Distributor } from 'libs/shared/content/distributor/management/model/src/lib/distributor.model';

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
