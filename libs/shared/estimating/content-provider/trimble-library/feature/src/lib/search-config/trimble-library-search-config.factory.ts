import { Injectable } from '@angular/core';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import {
  TOPAZ_COMPONENT_PROVIDER_KEY,
  TopazComponentProvider,
} from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { TrimbleLibrarySearchAdapterFactory } from '@hcworkspace/shared/estimating/content-provider/trimble-library/data-access';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { forkJoin } from 'rxjs';
import { map } from 'rxjs/operators';
import { TrimbleLibrarySearchConfig } from './trimble-library-search-config';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Injectable({ providedIn: 'root' })
export class TrimbleLibrarySearchConfigFactory {
  constructor(
    private adapterFactory: TrimbleLibrarySearchAdapterFactory,
    private componentSearchConfigFactory: ComponentSearchConfigFactory,
    private authenticateApi: AuthenticateApi,
    private estimatesApi: EstimatesApi
  ) {}

  getSearchConfig(provider: TopazComponentProvider, laborUnits: LaborUnits, region: string = '') {
    const config$ = forkJoin([
      this.componentSearchConfigFactory.columnFactory.getColumns(),
      this.componentSearchConfigFactory.getSearchConfig(provider, laborUnits, region),
    ]).pipe(
      map(([columns, discoverySearchConfig]) => {
        return new TrimbleLibrarySearchConfig(
          TOPAZ_COMPONENT_PROVIDER_KEY,
          discoverySearchConfig.providerName,
          this.adapterFactory.createTrimbleLibrarySearchAdapter(discoverySearchConfig.searchAdapter),
          columns,
          discoverySearchConfig.currencySymbol,
          this.authenticateApi,
          this.estimatesApi
        );
      })
    );

    return config$;
  }
}
