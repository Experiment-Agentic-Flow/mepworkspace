import { Injectable } from '@angular/core';
import { DiscoverySearchAdapterFactory } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import {
  TopazComponentProvider,
  TOPAZ_COMPONENT_PROVIDER_KEY,
} from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { forkJoin } from 'rxjs';
import { map, take, tap } from 'rxjs/operators';
import { TopazComponentSearchConfig } from '../search-config/topaz-component-search.config';
import { ColumnFactory } from './column.factory';
import { ComponentProviderFactory } from './component-provider.factory';

@Injectable({ providedIn: 'root' })
export class ComponentSearchConfigFactory {
  constructor(
    private adapterFactory: DiscoverySearchAdapterFactory,
    private columnFactory: ColumnFactory,
    private providerFactory: ComponentProviderFactory
  ) {}

  getSearchConfig(provider: TopazComponentProvider) {
    const config$ = forkJoin([this.columnFactory.getColumns(), this.providerFactory.getProvider(provider)]).pipe(
      map(([columns, providerDetails]) => {
        return new TopazComponentSearchConfig(
          TOPAZ_COMPONENT_PROVIDER_KEY,
          providerDetails.name,
          this.adapterFactory.createAdapter(providerDetails.sourceFilters, providerDetails.resultFilters),
          columns
        );
      }),
    );

    return config$;
  }
}
