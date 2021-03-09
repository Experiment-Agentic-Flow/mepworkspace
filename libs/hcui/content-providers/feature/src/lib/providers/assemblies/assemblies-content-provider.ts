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
  AssemblyComponent,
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
        const item: ContentItem = {
          itemId: itemId,
          itemDescription: assemblyDetails.assemblyName,
          catalogNumber: undefined,
          isAssembly: true,
          children: this.convertAssemblyComponentToContent(assemblyDetails.components),
          laborHours: undefined,
          manufacturerName: undefined,
          measureType: ItemMeasureType.Count,
          priceLaborUnit: undefined,
          priceLaborUnitMeasure: '',
          size: undefined,
          unitPrice: undefined,
          catalog: Catalog.Assemblies,
        };
        return item;
      })
    );
  }

  private convertAssemblyComponentToContent(assemblyComponentChildren: AssemblyComponent[]): ContentItem[] {
    return assemblyComponentChildren.map(child => <ContentItem>{
      itemId: child.componentId,
      itemDescription: child.productName,
      itemType: child.productType,
      manufacturerName: child.manufacturerName,
      size: child.componentName,
      catalogNumber: child.catalogNumber,
      quantity: child.quantity,
      materialName: child.material,
      measureType: child.measureType,
      unitPrice: child.traser?.column3price || 0,
      priceLaborUnit: this.mapPriceLaborUnit(child.traser?.uom.trim()),
      priceLaborUnitMeasure: '',
      laborHours: child.accubid?.labor || 0,
      isAssembly: false,
      catalog: Catalog.Assemblies,
    });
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
