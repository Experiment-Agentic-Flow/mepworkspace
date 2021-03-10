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
          children: this.mapAssemblyComponentToContentItem(assemblyDetails.components),
          laborHours: undefined,
          manufacturerName: undefined,
          measureType: ItemMeasureType.Count,
          priceLaborUnit: 0,
          priceLaborUnitMeasure: '',
          size: undefined,
          unitPrice: undefined,
          catalog: Catalog.Assemblies,
        };
        return item;
      })
    );
  }

  private mapAssemblyComponentToContentItem(assemblyComponentChildren: AssemblyComponent[]): ContentItem[] {
    const mappedItems =  assemblyComponentChildren.map(child => <ContentItem>{
      itemId: child.componentId,
      itemDescription: child.productName,
      itemType: child.productClass,
      manufacturerName: child.manufacturerName,
      size: child.componentName,
      catalogNumber: child.catalogNumber,
      quantity: child.quantity,
      materialName: child.material,
      measureType: child.measureType,
      priceLaborUnit: this.handlePriceLaborUomVariance(child), // This should be set before unit price / labor hour values
      priceLaborUnitMeasure: '',
      unitPrice: child.traser?.column3Price || 0,
      laborHours: child.accubid?.labor || 0,
      catalog: Catalog.Assemblies,
    });
    return mappedItems;
  }

  /**
   * The content being returned may or may not include price and labor information for the component.
   * There may be values present for one, both or neither.
   * Additionally if both pieces of information are present the unit quantity values may not match. This is
   * not currently supported as we only maintain a single priceLabourUnit value.
   * 
   * This function will try and resolve as best we can the various permutations of the data returned.
   **/
  private handlePriceLaborUomVariance(component: AssemblyComponent)
  {
    const mapPriceLaborUnit = (uom: string) => {
      switch (uom) {
        case 'E':
          return 1;
        case 'C':
          return 100;
        case 'M':
          return 1000;
        default:
          return 0;
      }
    };

    const priceUoMQuantity = mapPriceLaborUnit(component.traser?.uom.trim());
    const laborUoMQuantity = mapPriceLaborUnit(component.accubid?.uom.trim());

    if(!priceUoMQuantity && !laborUoMQuantity) { 
      return 1; // No price or labor information, default to 1.
    }
    else if(!priceUoMQuantity) {
      return laborUoMQuantity; // No price information, fallback on labor value.
    }
    else if(!laborUoMQuantity) { 
      return priceUoMQuantity; // No labor information, fallback on price value.
    }
    // In the case of a mismatch, multiply up either the price or labor values to maintain a single priceLaborUnit value.
    else if(priceUoMQuantity < laborUoMQuantity) {
      component.traser.column3Price = component.traser.column3Price * (laborUoMQuantity / priceUoMQuantity);
      return laborUoMQuantity;
    }
    else if(laborUoMQuantity < priceUoMQuantity) {
      component.accubid.labor = component.accubid.labor * (priceUoMQuantity / laborUoMQuantity);
      return priceUoMQuantity;
    }
    
    return priceUoMQuantity;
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
