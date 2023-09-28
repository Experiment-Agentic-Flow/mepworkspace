import { Injectable } from '@angular/core';
import { AssemblyPropertyFilter } from '@hcworkspace/shared/content/provider/topaz/assemblies/model';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';

@Injectable({ providedIn: 'root' })
export class ContentFilterFactory {
  constructor() {}

  getFilters(provider: TopazComponentProvider): Array<AssemblyPropertyFilter> {
    switch (provider) {
      case TopazComponentProvider.ElectricalNA:
        return [
          {
            property: 'Continent',
            values: ['NA'],
          },
          {
            property: 'TradeDiscipline',
            values: ['Electrical'],
          },
        ] as Array<AssemblyPropertyFilter>;

      case TopazComponentProvider.ElectricalUK:
        return [
          {
            property: 'Continent',
            values: ['UK'],
          },
          {
            property: 'TradeDiscipline',
            values: ['Electrical'],
          },
        ] as Array<AssemblyPropertyFilter>;

        case TopazComponentProvider.MechanicalUK:
        return [
          {
            property: 'Continent',
            values: ['UK'],
          },
          {
            property: 'TradeDiscipline',
            values: ['Mechanical'],
          },
        ] as Array<AssemblyPropertyFilter>;

      default:
        throw new Error(`Unable to provide content filters for the specified provider: ${provider}`);
    }
  }
}
