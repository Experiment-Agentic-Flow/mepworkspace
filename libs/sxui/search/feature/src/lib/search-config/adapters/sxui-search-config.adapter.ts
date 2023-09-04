import {Inject, Injectable} from '@angular/core';
import { SxuiColumnFactory } from '../columns/column.factory';
import {
  TOPAZ_COMPONENT_PROVIDER_KEY,
  TopazComponentProvider
} from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { forkJoin, of} from 'rxjs';
import { map, take } from 'rxjs/operators';
import {
  TopazComponentSearchConfig
} from '../../../../../../../shared/estimating/content-provider/topaz-component/feature/src/lib/search-config/topaz-component-search.config';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from "@ngneat/transloco";
import { DiscoverySearchAdapterFactory} from "@hcworkspace/shared/content/provider/topaz/discovery/data-access";
import {
  ResultFilterFactory
} from "../../../../../../../shared/estimating/content-provider/topaz-component/feature/src/lib/search-config/result-filters/results-filter.factory";
import {
  SourceFilterFactory
} from "../../../../../../../shared/estimating/content-provider/topaz-component/feature/src/lib/search-config/source-filters/source-filter.factory";
import {
  featureScopeName
} from "../../../../../../../shared/estimating/content-provider/topaz-component/feature/src/lib/transloco.scope";

@Injectable({
  providedIn: 'root',
})
export class SxSearchConfigFactoryAdapter {
  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private columnFactory: SxuiColumnFactory,
    private translocoService: TranslocoService,
    private adapterFactory: DiscoverySearchAdapterFactory,
    private resultFilterFactory: ResultFilterFactory,
    private sourceFilterFactory: SourceFilterFactory
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  private translationScope: ProviderScope | undefined;

  getSearchConfig(provider: TopazComponentProvider) {
    return forkJoin([
      this.columnFactory.getColumns(),
      this.getProviderName(provider),
      this.resultFilterFactory.getFilterCategories(provider),
      of(this.sourceFilterFactory.getFilters(provider)),
    ]).pipe(
      map(([columns, name, resultFilters, sourceFilters]) => {
        return new TopazComponentSearchConfig(
          TOPAZ_COMPONENT_PROVIDER_KEY,
          name,
          this.adapterFactory.createAdapter(sourceFilters, resultFilters),
          columns
        );
      })
    );
  }

  private getProviderName(provider: TopazComponentProvider) {
    const nameTranslationKey = provider[0].toLocaleLowerCase() + provider.slice(1);
    return this.translocoService
      .selectTranslate(`providers.${nameTranslationKey}`, {}, this.translationScope)
      .pipe(take(1));
  }
}
