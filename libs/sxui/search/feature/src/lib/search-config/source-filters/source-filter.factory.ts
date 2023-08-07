import { Injectable } from '@angular/core';
import {
  ContinentCode,
  DiscoveryPropertyFilter,
  TradeDiscipline,
} from '@hcworkspace/shared/content/provider/topaz/discovery/model';

@Injectable({ providedIn: 'root' })
export class SxuiSourceFilterFactory {
  constructor() {}

  getFilters(): Array<DiscoveryPropertyFilter> {
    return  [
      {
        property: 'ContinentCode',
        values: [ContinentCode.NA],
      },
      {
        property: 'TradeDisciplines',
        values: [TradeDiscipline.Piping, TradeDiscipline.Plumbing],
      },
    ]
  }
}
