import { Injectable } from '@angular/core';
import { AssemblyPropertyFilter } from '@hcworkspace/shared/content/provider/topaz/assemblies/model';
import { TopazAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';

@Injectable({ providedIn: 'root' })
export class ContentFilterFactory {
  constructor() {}

  getFilters(provider: TopazAssembliesProvider): Array<AssemblyPropertyFilter> {
    switch (provider) {
      case TopazAssembliesProvider.ElectricalNA:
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

      case TopazAssembliesProvider.ElectricalUK:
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

      case TopazAssembliesProvider.MechanicalUK:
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

      case TopazAssembliesProvider.NA:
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

      case TopazAssembliesProvider.UK:
        return [
          {
            property: 'Continent',
            values: ['UK'],
          },
          {
            property: 'TradeDiscipline',
            values: ['Electrical', 'Mechanical'],
          },
        ] as Array<AssemblyPropertyFilter>;

      default:
        throw new Error(`Unable to provide content filters for the specified provider: ${provider}`);
    }
  }
}
