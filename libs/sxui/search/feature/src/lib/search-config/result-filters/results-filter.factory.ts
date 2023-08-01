import { Inject, Injectable } from '@angular/core';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';

@Injectable({ providedIn: 'root' })
export class SxuiResultFilterFactory {
  translationScope: ProviderScope | undefined;
  constructor(private translocoService: TranslocoService, @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getFilterCategories() {
    //TODO here should be added sizes
    return this.getResultFilterCategories(['manufacturerName', 'productType']);
  }

  private getResultFilterCategories(filterProperties: string[]) {
    return forkJoin(
      filterProperties.map((filterProperty) => {
        return this.translocoService.selectTranslate(`resultFilters.${filterProperty}`, {}, this.translationScope).pipe(
          map((heading) => ({ filterProperty, filterHeading: heading })),
          take(1)
        );
      })
    );
  }
}
