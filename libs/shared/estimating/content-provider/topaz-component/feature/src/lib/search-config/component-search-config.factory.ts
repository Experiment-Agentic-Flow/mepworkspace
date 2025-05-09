import { Inject, Injectable } from '@angular/core';
import { DiscoverySearchAdapterFactory } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import {
  TOPAZ_COMPONENT_PROVIDER_KEY,
  TopazComponentProvider,
} from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { forkJoin, of } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { ResultFilterFactory } from './result-filters/results-filter.factory';
import { SourceFilterFactory } from './source-filters/source-filter.factory';
import { TopazComponentSearchConfig } from './topaz-component-search.config';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Injectable({ providedIn: 'root' })
export class ComponentSearchConfigFactory {
  private translationScope: ProviderScope | undefined;

  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private translocoService: TranslocoService,
    private adapterFactory: DiscoverySearchAdapterFactory,
    public columnFactory: ColumnFactory,
    private resultFilterFactory: ResultFilterFactory,
    private sourceFilterFactory: SourceFilterFactory,
    private regionService: RegionService,
    private authenticateApi: AuthenticateApi,
    private estimatesApi: EstimatesApi
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getSearchConfig(provider: TopazComponentProvider, laborUnits: LaborUnits, region: string = '') {
    const config$ = forkJoin([
      this.columnFactory.getColumns(),
      this.getProviderName(provider),
      this.resultFilterFactory.getFilterCategories(provider),
      of(this.sourceFilterFactory.getFilters(provider)),
    ]).pipe(
      map(([columns, name, resultFilters, sourceFilters]) => {
        return new TopazComponentSearchConfig(
          TOPAZ_COMPONENT_PROVIDER_KEY,
          name,
          this.adapterFactory.createAdapter(sourceFilters, resultFilters, laborUnits),
          columns,
          this.authenticateApi,
          this.estimatesApi,
          this.regionService.getCurrencySymbolBasedOnRegion(region)
        );
      })
    );

    return config$;
  }

  private getProviderName(provider: TopazComponentProvider) {
    const nameTranslationKey = provider[0].toLocaleLowerCase() + provider.slice(1);
    return this.translocoService
      .selectTranslate(`providers.${nameTranslationKey}`, {}, this.translationScope)
      .pipe(take(1));
  }
}
