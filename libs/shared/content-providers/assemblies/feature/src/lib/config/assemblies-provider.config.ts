import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { TranslocoService } from '@ngneat/transloco';
import { take, filter } from 'rxjs/operators';
import { scopeName } from '../transloco.scope';
import { ContentSearchAdapter } from '@hcworkspace/shared/content-search/data-access';
import { AssembliesProvider } from '../adapters/assemblies-provider.adapter';
import { SharedContentProvidersAssembliesFeatureModule } from '../shared-content-providers-assemblies-feature.module';

@Injectable({ providedIn: SharedContentProvidersAssembliesFeatureModule })
export class AssembliesProviderConfig extends ContentProviderConfig {
  providerName: string;
  providerKey: string = 'assemblies-data'
  searchAdapter: ContentSearchAdapter;

  constructor(searchProvider: AssembliesProvider, private translocoService: TranslocoService) {
    super();
    this.searchAdapter = searchProvider;

    this.translocoService.events$
      .pipe(
        filter(event => event.type === 'translationLoadSuccess' && event.payload.scope === scopeName),
        take(1)
      )
      .subscribe(() => {
        this.providerName = this.translocoService.translate('assembliesDataProvider.providerName');
        this.components = {
          searchComponent: {},

          filterComponent: {},

          breadcrumbComponent: {},

          resultsComponent: {
            componentConfig: {
              columnDefinitions: this.getGridColumns()
            }
          }
        };
      });
  }

  private getGridColumns(): GridColumn[] {
    return [];
  }
}
