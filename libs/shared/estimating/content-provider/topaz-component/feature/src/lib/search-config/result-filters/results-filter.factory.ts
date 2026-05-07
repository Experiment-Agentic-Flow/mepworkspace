import { Inject, Injectable, Signal } from '@angular/core';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { forkJoin } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({ providedIn: 'root' })
export class ResultFilterFactory {
  translationScope: ProviderScope | undefined;
  constructor(
    private translocoService: TranslocoService, 
    private featureFlagsApi: FeatureFlagsApi,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getFilterCategories(provider: TopazComponentProvider) {
    switch (provider) {
      case TopazComponentProvider.ElectricalUK:
      case TopazComponentProvider.MechanicalUK:
      case TopazComponentProvider.ElectricalNA:
      case TopazComponentProvider.MechanicalNA:
      case TopazComponentProvider.UK:
      case TopazComponentProvider.NA:{
        return this.getResultFilterCategories(['manufacturerName', 'productType', 'componentName', 'installType', 'material', 'color', 'finish']);
      }
      default:
        throw new Error(`No configured result filters for the specified provider: ${provider}`);
    }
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
