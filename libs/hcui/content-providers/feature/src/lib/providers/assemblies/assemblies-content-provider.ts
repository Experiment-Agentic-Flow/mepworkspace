import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { take, filter } from 'rxjs/operators';
import { scopeName } from '../../transloco.scope';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import { AssembliesSearchAdapter } from '@hcworkspace/hcui/content-providers/assemblies/data-access';
import { ContentProvider } from '../../models/content-provider';
import { EMPTY } from 'rxjs';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class AssembliesContentProvider implements ContentProvider {
  providerKey = 'assemblies';
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(assembliesSearchAdapter: AssembliesSearchAdapter, private translocoService: TranslocoService) {
    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === scopeName),
        take(1)
      )
      .subscribe(() => {
        this.contentSearchConfig = {
          providerName: this.translocoService.translate(`${scopeName}.assemblies.providerName`),
          providerKey: this.providerKey,
          searchAdapter: assembliesSearchAdapter,
          components: {
            resultsComponent: {
              componentConfig: {
                columnDefinitions: this.getGridColumns(),
              },
            },
          },
        };
      });
  }

  getContentDetails(itemId: string) {
    return EMPTY;
  }

  private getGridColumns(): GridColumn[] {
    return [
      {
        dataField: 'assemblyDescription',
        caption: this.translocoService.translate(`${scopeName}.assemblies.assemblyDescription`)
      },
    ];
  }
}
