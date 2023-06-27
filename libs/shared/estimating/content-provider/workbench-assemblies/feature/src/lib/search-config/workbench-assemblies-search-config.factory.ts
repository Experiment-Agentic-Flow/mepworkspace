import { Inject, Injectable } from '@angular/core';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { Observable, forkJoin } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssemblyLibrarySearchAdapterFactory } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import {
  WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
  WorkbenchAssembliesProvider,
} from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { ColumnFactory } from './columns/column.factory';
import { featureScopeName } from '../transloco.scope';

@Injectable({ providedIn: 'root' })
export class WorkbenchAssembliesSearchConfigFactory {
  private translationScope: ProviderScope | undefined;

  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private factory: AssemblyLibrarySearchAdapterFactory,
    private translocoService: TranslocoService,
    private columnFactory: ColumnFactory
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getSearchConfig(
    provider: WorkbenchAssembliesProvider,
    categorySearchEnabled: boolean
  ): Observable<ContentSearchProviderConfig> {
    const config$ = forkJoin([
      this.translocoService.selectTranslate('providerName', {}, this.translationScope).pipe(take(1)),
      this.columnFactory.getColumns(),
    ]).pipe(
      map(([providerName, columns]) => {
        const config = {
          searchAdapter: this.factory.createAdapter(this.getRootFolderPath(provider), categorySearchEnabled),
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

  private getRootFolderPath(provider: WorkbenchAssembliesProvider): string {
    switch (provider) {
      case WorkbenchAssembliesProvider.Electrical:
        return DiscriminatorIndustry.Electrical;
      case WorkbenchAssembliesProvider.Mechanical:
        return DiscriminatorIndustry.Mechanical;
    }
  }
}
