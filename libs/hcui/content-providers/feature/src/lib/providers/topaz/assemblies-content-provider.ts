import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { take, filter, map, switchMap } from 'rxjs/operators';
import { scopeName } from '../../transloco.scope';
import { GridColumn } from '@hcworkspace/shared/content/unified-search/ui';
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
@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class AssembliesContentProvider implements ContentProvider {
  providerKey = Catalog.Assemblies;
  contentSearchConfig: ContentSearchProviderConfig;
  assemblySearchAdapter: AssemblySearchAdapter;

  constructor(
    private assemblySearchService: AssemblySearchService,
    private assemblySearchAdapterFactory: AssemblySearchAdapterFactory,
    private translocoService: TranslocoService
  ) {
    this.assemblySearchAdapter = this.assemblySearchAdapterFactory.createAdapter(
      [
        {
          property: 'Continent',
          values: ['NA'],
        },
        {
          property: 'TradeDiscipline',
          values: ['Electrical'],
        },
      ],
      this.getIsDrillDownEnabled()
    );

    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === scopeName),
        take(1)
      )
      .subscribe(() => {
        this.contentSearchConfig = {
          providerName: this.translocoService.translate(`${scopeName}.assemblies.providerName`),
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

  getIsDrillDownEnabled() {
    return false;
  }

  getContentDetails(assemblyId: string) {
    return of([
      this.assemblySearchAdapter.cachedSearchResults.find((assembly) => assembly.assemblyId === assemblyId),
      this.assemblySearchAdapter.cachedLengthCountSearchResults.find((assembly) => assembly.assemblyId === assemblyId),
    ]).pipe(
      switchMap((assembly) => {
        if (assembly[0]) {
          return of(cloneDeep(assembly[0]));
        } else if (assembly[1]) {
          return of(cloneDeep(assembly[1]));
        }
        return this.assemblySearchService.searchLengthCountAssembly(assemblyId);
      }),
      map((assembly) => {
        const item: ContentItem = {
          assemblyType: assembly.assemblyType,
          itemId: assembly.assemblyId,
          itemDescription: assembly.name,
          catalogNumber: undefined,
          children: this.mapSplitPriceLaborAssemblyComponentToContentItem(assembly.components),
          laborHours: undefined,
          manufacturerName: undefined,
          measureType: undefined,
          priceQuantity: 0,
          laborQuantity: 0,
          priceLaborUnitMeasure: '',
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
          priceLaborUnitMeasure: '',
          unitPrice: this.setUnitPrice(component),
          laborHours: this.setLaborHours(component),
          catalog: Catalog.Assemblies,
          assemblyItemFrequency: component.frequency,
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
        caption: this.translocoService.translate(`${scopeName}.assemblies.assemblyDescription`),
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
    let laborHours = 0;
    if (component.accubid?.labor) {
      laborHours = component.accubid.labor;
    }
    if (component.labor?.value) {
      laborHours = component.labor.value;
    }
    return laborHours;
  }

  private setMeasureType(component): string {
    const measureType = component.measureType ?? component.calculationType;
    return measureType ? measureType.toLowerCase() : 'count';
  }
}

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class AssembliesContentProviderWithDrillDown extends AssembliesContentProvider {
  constructor(
    assemblySearchService: AssemblySearchService,
    assemblySearchAdapterFactory: AssemblySearchAdapterFactory,
    translocoService: TranslocoService
  ) {
    super(assemblySearchService, assemblySearchAdapterFactory, translocoService);
  }

  getIsDrillDownEnabled() {
    return true;
  }
}
