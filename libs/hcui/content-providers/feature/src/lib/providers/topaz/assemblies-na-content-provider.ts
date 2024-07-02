import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { take, filter, map, takeWhile, switchMap } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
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
  AssemblySearchAdapter,
  AssemblySearchAdapterFactory,
  AssemblySearchService,
} from '@hcworkspace/shared/content/provider/topaz/assemblies/data-access';
import { AssemblyComponent, LengthCountAssemblyComponent } from '@hcworkspace/shared/content/provider/model';
import { MEPColumnOptions, createColumnOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { StateService } from '../../application-services/state.service';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class AssembliesNAContentProvider implements ContentProvider {
  providerKey = Catalog.Assemblies;
  contentSearchConfig: ContentSearchProviderConfig;
  assemblySearchAdapter: AssemblySearchAdapter;
  private laborUnits: LaborUnits;
  private isAssemblyItemsEnhancementsEnabled: boolean;

  constructor(
    private assemblySearchService: AssemblySearchService,
    private assemblySearchAdapterFactory: AssemblySearchAdapterFactory,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {
    this.assemblySearchAdapter = this.assemblySearchAdapterFactory.createAdapter([
      {
        property: 'Continent',
        values: ['NA'],
      },
      {
        property: 'TradeDiscipline',
        values: ['Electrical'],
      },
    ]);

    this.stateService.laborUnits$.subscribe((laborUnits) => {
      this.laborUnits = laborUnits;
    });

    this.stateService.featureAssemblyItemsEnhancements$.subscribe((isAssemblyItemsEnhancementsEnabled) => {
       this.isAssemblyItemsEnhancementsEnabled = isAssemblyItemsEnhancementsEnabled
    });

    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === featureScopeName),
        take(1)
      )
      .subscribe(() => {
        this.contentSearchConfig = {
          providerName: this.translocoService.translate(`${featureScopeName}.assemblies.providerName`),
          providerKey: this.providerKey,
          searchAdapter: this.assemblySearchAdapter,
          components: {
            resultsComponent: {
              componentConfig: {
                gridOptions: createGridOptions({ columns: this.getSearchColumnDefinitions() }),
              },
            },
          },
        };
      });
  }

  getContentDetails(assemblyId: string) {
    return of([
      this.assemblySearchAdapter.cachedSearchResults.find((assembly) => assembly.assemblyId === assemblyId),
      this.assemblySearchAdapter.cachedLengthCountSearchResults.find((assembly) => assembly.assemblyId === assemblyId),
    ]).pipe(
      switchMap((assembly) => {
        if (assembly[0]) {
          return this.assemblySearchService.loadAssemblyComponentDetails(cloneDeep(assembly[0]), this.isAssemblyItemsEnhancementsEnabled);
        } else if (assembly[1]) {
          return this.assemblySearchService.loadAssemblyComponentDetails(cloneDeep(assembly[1]), this.isAssemblyItemsEnhancementsEnabled);
        }
        return this.assemblySearchService.getAssemblyDetails(assemblyId, this.isAssemblyItemsEnhancementsEnabled);
      }),
      map((assembly) => {
        const item: ContentItem = {
          assemblyType: assembly.assemblyType as AssemblyType,
          itemId: assembly.assemblyId,
          itemDescription: assembly.name,
          catalogNumber: undefined,
          children: this.mapSplitPriceLaborAssemblyComponentToContentItem(assembly.components),
          laborHours: undefined,
          manufacturerName: undefined,
          measureType: undefined,
          priceQuantity: 0,
          laborQuantity: 0,
          size: undefined,
          unitPrice: undefined,
          catalog: Catalog.Assemblies,
        };

        const assemblyType =
          (item.assemblyType as string) === 'Count'
            ? AssemblyType.Count
            : (item.assemblyType as string) === 'Length'
            ? AssemblyType.Length
            : (item.assemblyType as string) === 'Length & Count'
            ? AssemblyType.LengthAndCount
            : item.assemblyType;
        item.assemblyType = assemblyType;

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
          priceQuantity: component.pricing?.uomQuantity,
          laborQuantity: component.labor?.uomQuantity,
          unitPrice: this.setUnitPrice(component),
          laborHours: this.setLaborHours(component),
          laborValues: component.labor?.laborValues,
          catalog: Catalog.Assemblies,
          assemblyItemFrequency: component.frequency,
          assemblyItemCalculationBase: component.calculationType,
        }
    );
    return mappedItems;
  }

  private determineSize(componentName: string): string {
    return componentName && componentName !== 'NULL' ? componentName : 'No Size';
  }

  private getSearchColumnDefinitions(): MEPColumnOptions[] {
    return [
      createColumnOptions({
        dataField: 'name',
        caption: this.translocoService.translate(`${featureScopeName}.assemblies.assemblyDescription`),
      }),
    ];
  }

  private setUnitPrice(component) {
    let unitPrice = 0;
    if (component.traser?.column3Price) {
      unitPrice = component.traser.column3Price;
    }
    if (component.pricing?.list) {
      unitPrice = component.pricing.list;
    }
    return unitPrice;
  }

  private setLaborHours(component) {
    let laborValues = component.labor?.laborValues;
    let laborHours = 0;

    if (component.accubid?.labor) {
      laborHours = component.accubid.labor;
    }
    if (component.labor?.value) {
      laborHours = component.labor.value;
    }

    return discoveryItemMapper.laborHoursFromLaborValue(laborHours, laborValues, this.laborUnits);
  }

  private setMeasureType(component): string {
    const measureType = component.measureType ?? component.calculationType;
    return measureType ? measureType.toLowerCase() : 'count';
  }
}
