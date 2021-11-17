import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable()
export class PriceSettingsDistributorsGridColumnDefinition {
  constructor() {}

  get name(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'name',
      caption: 'Distributor Name',
      sortIndex: 0,
      sortOrder: 'asc',
    });
  }

  get distributorId(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'distributorId',
      caption: 'Distributor ID',
    });
  }

  get distributorAddress(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'distributorAddress',
      caption: 'Distributor Address',
    });
  }
}
