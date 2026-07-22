import { Inject, Injectable } from '@angular/core';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { Observable, forkJoin } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssemblyLibrarySearchAdapterFactory } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import {
  SEEDED_WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
  WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
} from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { ColumnFactory } from './columns/column.factory';
import { featureScopeName } from '../transloco.scope';
import { DesignationColumnsFactory } from './columns/designation-columns/designation-columns.factory';
import { DetailsColumnsFactory } from './columns/details-columns/details-columns.factory';

@Injectable({ providedIn: 'root' })
export class WorkbenchAssembliesSearchConfigFactory {
  private translationScope: ProviderScope | undefined;

  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private factory: AssemblyLibrarySearchAdapterFactory,
    private translocoService: TranslocoService,
    private columnFactory: ColumnFactory,
    private designationColumnFactory: DesignationColumnsFactory,
    private columnsDetailsFactory: DetailsColumnsFactory
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getSearchConfig(): Observable<ContentSearchProviderConfig> {
    const config$ = forkJoin([
      this.translocoService.selectTranslate('providerName', {}, this.translationScope).pipe(take(1)),
      this.columnFactory.getColumns(),
      this.columnsDetailsFactory.getAssemblyColumns(),
    ]).pipe(
      map(([providerName, columns, detailsColumns]) => {
        const config = {
          searchAdapter: this.factory.createAdapter('orderKey'),
          providerName,
          providerKey: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
          components: {
            resultsComponent: {
              componentConfig: {
                gridOptions: createGridOptions({ columns }),
                detailsOptions: createGridOptions({ columns: detailsColumns }),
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
      this.designationColumnFactory.getColumns(),
      this.columnsDetailsFactory.getDesignationColumns(),
    ]).pipe(
      map(([providerName, beginYourSearchTextTitle, beginYourSearchTextMessage, columns, detailsColumns]) => {
        const config = {
          searchAdapter: this.factory.createDesignationsAdapter('orderKey'),
          providerName,
          providerKey: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
          components: {
            resultsComponent: {
              componentConfig: {
                gridOptions: createGridOptions({ columns }),
                detailsOptions: createGridOptions({ columns: detailsColumns }),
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

  getSpecializedAssembliesSearchConfig(): Observable<ContentSearchProviderConfig> {
    const config$ = forkJoin([
      this.translocoService.selectTranslate('specializedAssemblyProviderName', {}, this.translationScope).pipe(take(1)),
      this.translocoService.selectTranslate('beginYourSearchTextTitle', {}, this.translationScope).pipe(take(1)),
      this.translocoService
        .selectTranslate('specializedAssemblySearchTextMessage', {}, this.translationScope)
        .pipe(take(1)),
      this.columnFactory.getColumns(),
      this.columnsDetailsFactory.getAssemblyColumns(),
    ]).pipe(
      map(([providerName, beginYourSearchTextTitle, beginYourSearchTextMessage, columns, detailsColumns]) => {
        const config = {
          searchAdapter: this.factory.createSpecializedAssemblyAdapter('orderKey'),
          providerName,
          providerKey: SEEDED_WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
          components: {
            resultsComponent: {
              componentConfig: {
                gridOptions: createGridOptions({ columns }),
                detailsOptions: createGridOptions({ columns: detailsColumns }),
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
