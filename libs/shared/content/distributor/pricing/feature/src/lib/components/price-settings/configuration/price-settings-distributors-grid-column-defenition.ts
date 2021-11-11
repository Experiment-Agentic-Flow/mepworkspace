import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable()
export class PriceSettingsDistributorsGridColumnDefinition {
  constructor() {}

  get name(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'name',
      caption: 'Name',
    });
  }

  get distributorId(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'distributorId',
      caption: 'Distributor Id',
    });
  }

  get distributorAddress(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'distributorAddress',
      caption: 'Address',
    });
  }
}
