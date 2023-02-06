import { Inject, Injectable } from '@angular/core';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, of } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';
import { ComponentSourceFilterFactory } from './component-source-filter.factory';
import { ComponentResultFilterFactory } from './component-results-filter.factory';

@Injectable({ providedIn: 'root' })
export class ComponentProviderFactory {
  private translationScope: ProviderScope | undefined;

  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private translocoService: TranslocoService,
    private resultFilterFactory: ComponentResultFilterFactory,
    private sourceFilterFactory: ComponentSourceFilterFactory
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getProvider(provider: TopazComponentProvider) {
    return forkJoin([
      this.getProviderName(provider),
      this.resultFilterFactory.getFilterCategories(provider),
      of(this.sourceFilterFactory.getFilters(provider)),
    ]).pipe(
      map(([translatedName, resultFilters, sourceFilters]) => ({
        name: translatedName,
        sourceFilters,
        resultFilters,
      }))
    );
  }

  private getProviderName(provider: TopazComponentProvider) {
    const nameTranslationKey = provider[0].toLocaleLowerCase() + provider.slice(1);
    return this.translocoService
      .selectTranslate(`providers.${nameTranslationKey}`, {}, this.translationScope)
      .pipe(take(1));
  }
}
