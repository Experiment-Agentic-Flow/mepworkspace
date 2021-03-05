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
import { Catalog, ContentItem, ContentProvider, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class AssembliesContentProvider implements ContentProvider {
  providerKey = 'assemblies';
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(
    private assembliesSearchAdapter: AssembliesSearchAdapter,
    private assembliesSearchService: AssembliesSearchService,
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
    return this.assembliesSearchService.getAssemblyDetails(itemId).pipe(
      map((assemblyDetails: AssemblyDetails) => {
        // Assembly Children
        assemblyDetails.components?.forEach((item) => {
          item.catalog = Catalog.Assemblies;
          item.priceLaborUnit = this.mapPriceLaborUnit(item.priceLaborUnit);
        });
        // Assembly Header
        const item: ContentItem = {
          itemId: itemId,
          itemDescription: assemblyDetails.assemblyName,
          catalogNumber: undefined,
          children: assemblyDetails.components,
          laborHours: undefined,
          manufacturerName: undefined,
          measureType: ItemMeasureType.Count,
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

  private mapPriceLaborUnit(uom: string) {
    switch (uom) {
      case 'E':
        return 1;
      case 'C':
        return 100;
      case 'M':
        return 1000;
      default:
        return 1;
    }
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
