import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { take, filter, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { scopeName } from '../../transloco.scope';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import {
  AssemblyType,
  Catalog,
  ContentItem,
  ContentProvider,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { of } from 'rxjs';
import cloneDeep from 'lodash/cloneDeep';
import {
  AssemblyLibrarySearchAdapter,
  AssemblyLibrarySearchService,
} from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { AssemblyComponent, LengthCountAssemblyComponent } from '@hcworkspace/shared/content/provider/model';
import { StateService } from '../../application-services/state.service';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class AssemblyLibraryContentProvider implements ContentProvider {
  providerKey = 'assembly-library';
  contentSearchConfig: ContentSearchProviderConfig;
  isLengthCountAssembliesEnabled: boolean;

  constructor(
    private assemblyLibrarySearchAdapter: AssemblyLibrarySearchAdapter,
    private assemblyLibrarySearchService: AssemblyLibrarySearchService,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {
    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === scopeName),
        take(1)
      )
      .subscribe(() => {
        this.contentSearchConfig = {
          providerName: this.translocoService.translate(`${scopeName}.assemblyLibrary.providerName`),
          providerKey: this.providerKey,
          searchAdapter: this.assemblyLibrarySearchAdapter,
          components: {
            resultsComponent: {
              componentConfig: {
                columnDefinitions: this.getSearchColumnDefinitions(),
              },
            },
          },
        };
      });
  }

  getContentDetails(assemblyId: string, isFeatureFlagEnabled: boolean) {
    this.isLengthCountAssembliesEnabled = isFeatureFlagEnabled;
    return of([
      this.assemblyLibrarySearchAdapter.cachedSearchResults.find((assembly) => assembly.assemblyId === assemblyId),
      this.assemblyLibrarySearchAdapter.cachedLengthCountSearchResults.find((assembly) => assembly.assemblyId === assemblyId),
    ]).pipe(
      switchMap((assembly) => {
        if (assembly[0]) {
          return of(cloneDeep(assembly[0]));
        } else if (assembly[1]) {
          return of(cloneDeep(assembly[1]));
        }
        if (!this.isLengthCountAssembliesEnabled) {
          return this.assemblyLibrarySearchService.searchAssembly(assemblyId);
        } else {
          return this.assemblyLibrarySearchService.searchLengthCountAssembly(assemblyId);
        }
      }),
      withLatestFrom(this.stateService.isSplitPriceLaborEnabled$),
      map(([assembly, isSplitPriceLaborEnabled]) => {
        const item: ContentItem = {
          assemblyType: assembly.assemblyType,
          itemId: assembly.assemblyId,
          itemDescription: assembly.name,
          catalogNumber: undefined,
          children: isSplitPriceLaborEnabled
            ? this.mapSplitPriceLaborAssemblyComponentToContentItem(assembly.components)
            : this.mapAssemblyComponentToContentItem(assembly.components),
          laborHours: undefined,
          manufacturerName: undefined,
          measureType: undefined,
          priceQuantity: 0,
          laborQuantity: 0,
          priceLaborUnit: 0,
          priceLaborUnitMeasure: '',
          size: undefined,
          unitPrice: undefined,
          catalog: Catalog.Assemblies,
        };

        if (this.isLengthCountAssembliesEnabled) {
          const assemblyType =
            (item.assemblyType as string) === 'Count'
              ? AssemblyType.Count
              : (item.assemblyType as string) === 'Length'
              ? AssemblyType.Length
              : (item.assemblyType as string) === 'Length & Count'
              ? AssemblyType.LengthAndCount
              : item.assemblyType;
          item.assemblyType = assemblyType;
        }

        switch (item.assemblyType) {
          case undefined:
          case null:
          case AssemblyType.Count: {
            item.measureType = ItemMeasureType.Count;
            break;
          }
          case AssemblyType.LengthAndCount:
          case AssemblyType.Length: {
            item.measureType = ItemMeasureType.Length;
            break;
          }
          default: {
            break;
          }
        }

        return item;
      })
    );
  }

  private mapAssemblyComponentToContentItem(
    assemblyComponents: AssemblyComponent[] | LengthCountAssemblyComponent[]
  ): ContentItem[] {
    const mappedItems = assemblyComponents.map(
      (component) =>
        <ContentItem>{
          itemId: component.componentId,
          itemDescription: component.productName,
          itemType: component.productClass,
          manufacturerName: component.manufacturerName,
          size: this.determineSize(component.componentName),
          catalogNumber: component.catalogNumber,
          quantity: component.quantity,
          materialName: component.material,
          measureType: this.setMeasureType(component),
          priceQuantity: 1,
          laborQuantity: 1,
          priceLaborUnit: this.handlePriceLaborUomVariance(component), // This should be set before unit price / labor hour values
          priceLaborUnitMeasure: '',
          unitPrice: this.setUnitPrice(component),
          laborHours: this.setLaborHours(component),
          catalog: Catalog.Assemblies,
          assemblyItemFrequency: component.frequency,
        }
    );
    return mappedItems;
  }

  private mapSplitPriceLaborAssemblyComponentToContentItem(
    assemblyComponents: AssemblyComponent[] | LengthCountAssemblyComponent[]
  ): ContentItem[] {
    const mappedItems = assemblyComponents.map(
      (component) =>
        <ContentItem>{
          itemId: component.componentId,
          itemDescription: component.productName,
          itemType: component.productClass,
          manufacturerName: component.manufacturerName,
          size: this.determineSize(component.componentName),
          catalogNumber: component.catalogNumber,
          quantity: component.quantity,
          materialName: component.material,
          measureType: this.setMeasureType(component),
          priceQuantity: this.mapPriceQuantity(component),
          laborQuantity: this.mapLaborQuantity(component),
          priceLaborUnit: 1,
          priceLaborUnitMeasure: '',
          unitPrice: this.setUnitPrice(component),
          laborHours: this.setLaborHours(component),
          catalog: Catalog.Assemblies,
          assemblyItemFrequency: component.frequency,
        }
    );
    return mappedItems;
  }

  private mapPriceQuantity(component): number {
    if (this.isLengthCountAssembliesEnabled) {
      return component.pricing?.uomQuantity;
    } else {
      return this.mapPriceLaborUnit(component.traser?.uom?.trim());
    }
  }

  private mapLaborQuantity(component): number {
    if (this.isLengthCountAssembliesEnabled) {
      return component.labor?.uomQuantity;
    } else {
      return component.accubid?.uomQuantity;
    }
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
        return 0;
    }
  }

  /**
   * The content being returned may or may not include price and labor information for the component.
   * There may be values present for one, both or neither.
   * Additionally if both pieces of information are present the unit quantity values may not match. This is
   * not currently supported as we only maintain a single priceLabourUnit value.
   *
   * This function will try and resolve as best we can the various permutations of the data returned.
   **/
  private handlePriceLaborUomVariance(component) {
    const priceUoMQuantity = this.mapPriceLaborUnit(
      this.isLengthCountAssembliesEnabled ? component.pricing?.uom?.trim() : component.traser?.uom?.trim()
    );
    const laborUoMQuantity = this.mapPriceLaborUnit(
      this.isLengthCountAssembliesEnabled ? component.labor?.uom?.trim() : component.accubid?.uom?.trim()
    );

    if (!priceUoMQuantity && !laborUoMQuantity) {
      return 1; // No price or labor information, default to 1.
    } else if (!priceUoMQuantity) {
      return laborUoMQuantity; // No price information, fallback on labor value.
    } else if (!laborUoMQuantity) {
      return priceUoMQuantity; // No labor information, fallback on price value.
    }
    // In the case of a mismatch, multiply up either the price or labor values to maintain a single priceLaborUnit value.
    else if (priceUoMQuantity < laborUoMQuantity) {
      if (this.isLengthCountAssembliesEnabled) {
        component.pricing.list = component.pricing.list * (laborUoMQuantity / priceUoMQuantity);
      } else {
        component.traser.column3Price = component.traser.column3Price * (laborUoMQuantity / priceUoMQuantity);
      }
      return laborUoMQuantity;
    } else if (laborUoMQuantity < priceUoMQuantity) {
      if (this.isLengthCountAssembliesEnabled) {
        component.labor.value = component.labor.value * (priceUoMQuantity / laborUoMQuantity);
      } else {
        component.accubid.labor = component.accubid.labor * (priceUoMQuantity / laborUoMQuantity);
      }
      return priceUoMQuantity;
    }

    return priceUoMQuantity;
  }

  private determineSize(componentName: string): string {
    return componentName && componentName !== 'NULL' ? componentName : 'No Size';
  }

  private getSearchColumnDefinitions(): GridColumn[] {
    return [
      {
        dataField: 'name',
        caption: this.translocoService.translate(`${scopeName}.assemblies.assemblyDescription`),
      },
    ];
  }

  private setUnitPrice(component) {
    let unitPrice = 0;
    if (component.traser?.column3Price) {
      unitPrice = component.traser.column3Price;
    }
    if (this.isLengthCountAssembliesEnabled && component.pricing?.list) {
      unitPrice = component.pricing.list;
    }
    return unitPrice;
  }

  private setLaborHours(component) {
    let laborHours = 0;
    if (component.accubid?.labor) {
      laborHours = component.accubid.labor;
    }
    if (this.isLengthCountAssembliesEnabled && component.labor?.value) {
      laborHours = component.labor.value;
    }
    return laborHours;
  }

  private setMeasureType(component): string {
    const measureType = component.measureType ?? component.calculationType;
    return measureType ? measureType.toLowerCase() : 'count';
  }
}
