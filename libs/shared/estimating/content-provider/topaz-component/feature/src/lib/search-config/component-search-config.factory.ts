import { Inject, Injectable } from '@angular/core';
import { DiscoverySearchAdapterFactory } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import {
  TopazComponentProvider,
  TOPAZ_COMPONENT_PROVIDER_KEY,
} from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, of } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { ResultFilterFactory } from './result-filters/results-filter.factory';
import { SourceFilterFactory } from './source-filters/source-filter.factory';
import { TopazComponentSearchConfig } from './topaz-component-search.config';

@Injectable({ providedIn: 'root' })
export class ComponentSearchConfigFactory {
  private translationScope: ProviderScope | undefined;

  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private translocoService: TranslocoService,
    private adapterFactory: DiscoverySearchAdapterFactory,
    private columnFactory: ColumnFactory,
    private resultFilterFactory: ResultFilterFactory,
    private sourceFilterFactory: SourceFilterFactory
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getSearchConfig(provider: TopazComponentProvider) {
    const config$ = forkJoin([
      this.columnFactory.getColumns(),
      this.getProviderName(provider),
      this.resultFilterFactory.getFilterCategories(provider),
      of(this.sourceFilterFactory.getFilters(provider)),
      of(provider)
    ]).pipe(
      map(([columns, name, resultFilters, sourceFilters, provider]) => {

        // Interim step while doing refactor before deciding if we update the provider to TOPAZ_COMPONENT_KEY
        let key = TOPAZ_COMPONENT_PROVIDER_KEY;
        switch (provider) {
          case 'TopazElectricalNA':
            key = 'TopazNaElectrical';
            break;
          case 'TopazElectricalUK':            
            key = 'Luckins';
            break;
          default:
            break;
        }
        return new TopazComponentSearchConfig(
          key,
          name,
          this.adapterFactory.createAdapter(sourceFilters, resultFilters),
          columns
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
