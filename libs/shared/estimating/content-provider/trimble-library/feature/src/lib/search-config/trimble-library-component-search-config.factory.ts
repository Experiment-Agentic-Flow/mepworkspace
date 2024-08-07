import { Inject, Injectable } from '@angular/core';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import {
  TOPAZ_COMPONENT_PROVIDER_KEY,
  TopazComponentProvider,
} from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { forkJoin, of } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { TrimbleLibrarySearchAdapterFactory } from '../adapter/trimble-library-search-adapter.factory';
import { featureScopeName } from '../transloco.scope';
import { TrimbleLibrarySearchConfig } from './trimble-library-search-config';

@Injectable({ providedIn: 'root' })
export class TrimbleLibraryComponentSearchConfigFactory {
  private translationScope: ProviderScope | undefined;

  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private translocoService: TranslocoService,
    private adapterFactory: TrimbleLibrarySearchAdapterFactory,
    private componentSearchConfigFactory: ComponentSearchConfigFactory
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getSearchConfig(provider: TopazComponentProvider, laborUnits: LaborUnits, region: string = '') {
    const config$ = forkJoin([
      this.componentSearchConfigFactory.columnFactory.getColumns(),
      this.getProviderName(provider),
      this.componentSearchConfigFactory.resultFilterFactory.getFilterCategories(provider),
      of(this.componentSearchConfigFactory.sourceFilterFactory.getFilters(provider)),
    ]).pipe(
      map(([columns, name, resultFilters, sourceFilters]) => {
        return new TrimbleLibrarySearchConfig(
          TOPAZ_COMPONENT_PROVIDER_KEY,
          name,
          this.adapterFactory.createTrimbleLibrarySearchAdapter(sourceFilters, resultFilters, laborUnits),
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
