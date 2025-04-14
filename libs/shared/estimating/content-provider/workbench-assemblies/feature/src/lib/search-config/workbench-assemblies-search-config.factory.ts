import { Inject, Injectable, Signal } from '@angular/core';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { Observable, forkJoin } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssemblyLibrarySearchAdapterFactory } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { ColumnFactory } from './columns/column.factory';
import { featureScopeName } from '../transloco.scope';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../workbench-assemblies-flags';

@Injectable({ providedIn: 'root' })
export class WorkbenchAssembliesSearchConfigFactory {
  private translationScope: ProviderScope | undefined;
  private readonly featureUserDefinedOrder: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_UserDefinedOrder
  );

  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private factory: AssemblyLibrarySearchAdapterFactory,
    private translocoService: TranslocoService,
    private columnFactory: ColumnFactory,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getSearchConfig(): Observable<ContentSearchProviderConfig> {
    const config$ = forkJoin([
      this.translocoService.selectTranslate('providerName', {}, this.translationScope).pipe(take(1)),
      this.columnFactory.getColumns(),
    ]).pipe(
      map(([providerName, columns]) => {
        const config = {
          searchAdapter: this.factory.createAdapter(this.featureUserDefinedOrder() ? 'orderKey' : null),
          providerName,
          providerKey: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
          components: {
            resultsComponent: {
              componentConfig: {
                gridOptions: createGridOptions({ columns }),
              },
            },
          },
        } as ContentSearchProviderConfig;

        return config;
      }),
      take(1)
    );
    return config$;
  }

  getDesignationsSearchConfig(): Observable<ContentSearchProviderConfig> {
    const config$ = forkJoin([
      this.translocoService.selectTranslate('designationProviderName', {}, this.translationScope).pipe(take(1)),
      this.translocoService.selectTranslate('beginYourSearchTextTitle', {}, this.translationScope).pipe(take(1)),
      this.translocoService.selectTranslate('beginYourSearchTextMessage', {}, this.translationScope).pipe(take(1)),
      this.columnFactory.getDesignationColumns(),
    ]).pipe(
      map(([providerName, beginYourSearchTextTitle, beginYourSearchTextMessage, columns]) => {
        const config = {
          searchAdapter: this.factory.createDesignationsAdapter(),
          providerName,
          providerKey: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
          components: {
            resultsComponent: {
              componentConfig: {
                gridOptions: createGridOptions({ columns }),
                beginYourSearchTextTitle,
                beginYourSearchTextMessage,
              },
            },
          },
        } as ContentSearchProviderConfig;

        return config;
      }),
      take(1)
    );
    return config$;
  }
}
