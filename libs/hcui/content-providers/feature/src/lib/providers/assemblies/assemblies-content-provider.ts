import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { take, filter, map } from 'rxjs/operators';
import { scopeName } from '../../transloco.scope';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import {
  AssemblyDetails,
  AssembliesSearchAdapter,
  AssembliesSearchService,
} from '@hcworkspace/hcui/content-providers/assemblies/data-access';
import { ContentProvider } from '../../models/content-provider';
import { ContentItem } from '../../models/content-item.model';
import { Catalog } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class AssembliesContentProvider implements ContentProvider {
  providerKey = 'assemblies';
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(
    private assembliesSearchAdapter: AssembliesSearchAdapter,
    private assembliesSearchSerive: AssembliesSearchService,
    private translocoService: TranslocoService
  ) {
    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === scopeName),
        take(1)
      )
      .subscribe(() => {
        this.contentSearchConfig = {
          providerName: this.translocoService.translate(`${scopeName}.assemblies.providerName`),
          providerKey: this.providerKey,
          searchAdapter: this.assembliesSearchAdapter,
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
    return this.assembliesSearchSerive.getAssemblyDetails(itemId).pipe(
      map((assemblyDetails: AssemblyDetails) => {
        const item: ContentItem = {
          itemId: itemId,
          itemDescription: assemblyDetails.assemblyName,
          catalogNumber: undefined,
          laborHours: undefined,
          manufacturerName: undefined,
          measureType: undefined,
          priceLaborUnit: undefined,
          priceLaborUnitMeasure: undefined,
          size: undefined,
          unitPrice: undefined,
          catalog: Catalog.Assemblies,
        };
        return item;
      })
    );
  }

  private getGridColumns(): GridColumn[] {
    return [
      {
        dataField: 'assemblyName',
        caption: this.translocoService.translate(`${scopeName}.assemblies.assemblyDescription`),
      },
    ];
  }
}
