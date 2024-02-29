import { Injectable } from '@angular/core';
import {
  ContinentCode,
  DiscoveryPropertyFilter,
  TradeDiscipline,
} from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';

@Injectable({ providedIn: 'root' })
export class SourceFilterFactory {
  constructor() {}

  getFilters(provider: TopazComponentProvider): Array<DiscoveryPropertyFilter> {
    switch (provider) {
      case TopazComponentProvider.ElectricalUK:
        return [
          {
            property: 'ContinentCode',
            values: [ContinentCode.EU],
          },
          {
            property: 'CountryCode',
            values: ['GB'],
          },
          {
            property: 'TradeDisciplines',
            values: [TradeDiscipline.Electrical, TradeDiscipline.LowVoltage],
          },
        ];

      case TopazComponentProvider.MechanicalUK:
        return [
          {
            property: 'ContinentCode',
            values: [ContinentCode.EU],
          },
          {
            property: 'CountryCode',
            values: ['GB'],
          },
          {
            property: 'TradeDisciplines',
            values: [TradeDiscipline.Piping, TradeDiscipline.Plumbing],
          },
        ];

      case TopazComponentProvider.ElectricalNA:
        return [
          {
            property: 'ContinentCode',
            values: [ContinentCode.NA],
          },
          {
            property: 'TradeDisciplines',
            values: [TradeDiscipline.Electrical],
          },
        ];

      case TopazComponentProvider.MechanicalNA:
        return [
          {
            property: 'ContinentCode',
            values: [ContinentCode.NA],
          },
          {
            property: 'TradeDisciplines',
            values: [TradeDiscipline.Piping, TradeDiscipline.Plumbing],
          },
        ];
      case TopazComponentProvider.UK:
        return [
          {
            property: 'ContinentCode',
            values: [ContinentCode.EU],
          },
          {
            property: 'CountryCode',
            values: ['GB'],
          },
          {
            property: 'TradeDisciplines',
            values: [
              TradeDiscipline.Electrical,
              TradeDiscipline.LowVoltage,
              TradeDiscipline.Piping,
              TradeDiscipline.Plumbing,
            ],
          },
        ];
      case TopazComponentProvider.NA:
        return [
          {
            property: 'ContinentCode',
            values: [ContinentCode.NA],
          },
          {
            property: 'TradeDisciplines',
            values: [TradeDiscipline.Electrical, TradeDiscipline.Piping, TradeDiscipline.Plumbing],
          },
        ];
      default:
        throw new Error(`Unable to provide source filters for the specified provider: ${provider}`);
    }
  }
}
