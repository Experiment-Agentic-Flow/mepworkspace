import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { take, filter, map, switchMap, withLatestFrom, catchError } from 'rxjs/operators';
import { scopeName } from '../../transloco.scope';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import {
  AssemblyType,
  Catalog,
  ContentItem,
  ContentProvider,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { of, throwError } from 'rxjs';
import cloneDeep from 'lodash/cloneDeep';
import {
  AssemblyLibrarySearchAdapter,
  AssemblyLibrarySearchService,
} from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { AssemblyComponent, LengthCountAssemblyComponent } from '@hcworkspace/shared/content/provider/model';
import { MEPColumnOptions, createColumnOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class AssemblyLibraryContentProvider implements ContentProvider {
  providerKey = Catalog.AssemblyLibrary;
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(
    private assemblyLibrarySearchAdapter: AssemblyLibrarySearchAdapter,
    private assemblyLibrarySearchService: AssemblyLibrarySearchService,
    private translocoService: TranslocoService,
    private toastService: ToastService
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
                gridOptions: createGridOptions({ columns: this.getSearchColumnDefinitions() }),
              },
            },
          },
        };
      });
  }

  getContentDetails(assemblyId: string) {
    return of(
      this.assemblyLibrarySearchAdapter.cachedLengthCountSearchResults.find(
        (assembly) => assembly.assemblyId === assemblyId
      )
    ).pipe(
      switchMap((assembly) => {
        //Only take cached version if it has components, as not the full details are contained in the search results
        if (assembly?.components?.length > 0) {
          return of(cloneDeep(assembly));
        }
        return this.assemblyLibrarySearchService.getAssemblyDetails(assemblyId);
      }),
      withLatestFrom(of(true)),
      map(([assembly]) => {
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
          catalog: Catalog.AssemblyLibrary,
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
      }),
      catchError((error) => {
        this.toastService.error('', 'toastError', 5000, [
            this.translocoService.translate('takeoff.assemblyLibraryUnavailable'),
        ]);
        return throwError(error);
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
          catalog: Catalog.AssemblyLibrary,
          assemblyItemFrequency: component.frequency,
        }
    );
    return mappedItems;
  }

  private determineSize(componentName: string): string {
    return componentName && componentName !== 'NULL' ? componentName : 'No Size';
  }

  private getSearchColumnDefinitions(): Array<MEPColumnOptions> {
    return [
      createColumnOptions({
        dataField: 'name',
        caption: this.translocoService.translate(`${scopeName}.assemblyLibrary.assemblyDescription`),
      }),
      createColumnOptions({
        dataField: 'path',
        caption: this.translocoService.translate(`${scopeName}.assemblyLibrary.folderPath`),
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
