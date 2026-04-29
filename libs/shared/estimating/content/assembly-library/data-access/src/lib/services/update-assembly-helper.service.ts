import { Injectable } from '@angular/core';
import {
  DesignationComponent,
  AssemblyItemUi,
  AssemblyOrchestrationRequest,
  ContentList,
  ItemRequest,
  OperationType,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { UpdateAssemblyRequest } from '../models/update-assembly-request';
import { Guid } from 'guid-typescript';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { Observable, of, switchMap } from 'rxjs';
import {
  AssemblyItemSourceType,
  LengthCountAssemblyComponent,
  LengthCountAssemblyDetail,
} from '@hcworkspace/shared/content/provider/model';
import { AssemblyCategory, CalculationBaseType, ContentItem } from '@hcworkspace/data-models/estimate-models';
import { Origin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { discoveryItemMapper } from '@hcworkspace/shared/estimating/content/topaz/util';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/content/item-library/api';
import { AssemblyLibrarySearchService } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { LaborHelperService } from '@hcworkspace/shared/estimating/content-provider/item-library/util';
import { AssembliesHelper } from '../+state/assemblies.helper';
@Injectable({
  providedIn: 'root',
})
export class UpdateAssemblyHelperService {
  constructor(
    private assemblyLibrarySearchService: AssemblyLibrarySearchService,
    private trimbleContentExplorerApi: TrimbleContentExplorerApi,
    private laborHelperService: LaborHelperService
  ) {}

  public setupUpdateAssemblyRequest(
    assemblyRequest: AssemblyOrchestrationRequest,
    selectedList: ContentList,
    trackingAssemblyItems: AssemblyItemUi[],
    laborUnits: LaborUnits,
    estimateId: string
  ): Observable<UpdateAssemblyRequest> {
    let itemRequests = AssembliesHelper.computeItemRequests(assemblyRequest.assemblyItems, trackingAssemblyItems);

    const updateAssemblyRequest: UpdateAssemblyRequest = {
      transactionId: assemblyRequest.transactionId,
      description: assemblyRequest.name,
      key: assemblyRequest.key,
      listId: selectedList.id,
      assemblyCategory: assemblyRequest.assemblyCategory,
      assemblyId: assemblyRequest.assemblyId,
      correlationId: Guid.create().toString(),
      assemblyType: assemblyRequest.assemblyType,
      estimateId: estimateId,
    };

    if (
      assemblyRequest.assemblyCategory === AssemblyCategory.Designation &&
      itemRequests.filter((x) => x.operation !== OperationType.Unmodified).length > 0
    ) {
      // Fetch extended properties for items that are not unmodified
      return this.getExtendedProperties(
        itemRequests.filter((x) => x.operation !== OperationType.Delete),
        laborUnits
      ).pipe(
        switchMap((assemblyComponents) => {
          itemRequests.forEach((itemRequest) => {
            if (itemRequest.operation === OperationType.Delete) {
              return;
            }

            const assemblyComponent = assemblyComponents.find(
              (component) => component.itemId === itemRequest.item.sourceId
            );
            itemRequest.extendedProperties = {
              ...assemblyComponent,
              itemFrequency: itemRequest.item.frequency,
              itemQuantity: itemRequest.item.quantity,
              calculationBaseType: itemRequest.item.calculationBase as CalculationBaseType,
              priceOrigin: itemRequest.item.isQuotedItem ? PriceOrigin.Quoted : assemblyComponent.priceOrigin,
            };
          });

          updateAssemblyRequest.items = itemRequests;

          return of(updateAssemblyRequest);
        })
      );
    }

    updateAssemblyRequest.items = itemRequests.filter((x) => x.operation !== 'Unmodified');
    return of(updateAssemblyRequest);
  }

  private getExtendedProperties(
    itemRequests: Array<ItemRequest>,
    laborUnits: LaborUnits
  ): Observable<Array<DesignationComponent>> {
    const lengthCountAssemblyComponents = [
      ...new Set(
        itemRequests.map(
          (itemRequest) =>
            ({
              sourceId: itemRequest.item.sourceId,
              source: itemRequest.item.source,
            }) as LengthCountAssemblyComponent
        )
      ),
    ];

    return this.assemblyLibrarySearchService
      .loadAssemblyComponentDetails({ items: lengthCountAssemblyComponents } as LengthCountAssemblyDetail)
      .pipe(
        switchMap(async (response) => {
          const contentItems = this.convertToContentItem(response.items, laborUnits);
          const assemblyComponents = this.convertToAssemblyComponent(
            await this.trimbleContentExplorerApi.updateContentItemsWithCustomProperties(contentItems, laborUnits)
          );

          return assemblyComponents;
        })
      );
  }

  private convertToContentItem(components: any[], laborUnits: LaborUnits): ContentItem[] {
    return components.map((component) => {
      return {
        itemId: component.componentId,
        itemDescription: component.productName,
        itemType: component.productClass,
        manufacturerName: component.manufacturerName,
        installationType: component.installationType,
        material: component.material,
        color: component.color,
        finish: component.finish,
        size: this.determineSize(component.componentName),
        catalogNumber: component.catalogNumber,
        quantity: component.quantity,
        measureType: component.measureType,
        priceQuantity: component.pricing?.uomQuantity,
        laborQuantity: component.labor?.uomQuantity,
        unitPrice: this.setUnitPrice(component),
        laborHours: this.setLaborHours(component, laborUnits),
        laborValues: component.labor?.laborValues,
        catalog: component.catalog,
        assemblyItemFrequency: component.frequency,
        assemblyItemCalculationBase: component.calculationType,
        itemProps: {
          isQuotedItem: component.isQuotedItem,
          upc: component.upc,
          tsi: component.tsi,
        },
      } as ContentItem;
    });
  }

  private convertToAssemblyComponent(components: ContentItem[]): DesignationComponent[] {
    return components.map(
      (item) =>
        ({
          calculationBaseType: item.assemblyItemCalculationBase,
          catalog: item.catalog,
          catalogNumber: item.catalogNumber,
          color: item.color,
          discountMultiplier: item.discountMultiplier,
          finish: item.finish,
          installationType: item.installationType,
          itemDescription: item.itemDescription,
          itemFrequency: item.assemblyItemFrequency,
          itemId: item.itemId,
          itemQuantity: item.quantity,
          itemType: item.itemType,
          labor: item.laborHours,
          laborOrigin: item.laborOrigin,
          laborQuantity: item.laborQuantity || 1,
          laborType: item.laborType,
          laborValues: item.laborValues,
          manufacturer: item.manufacturerName,
          material: item.material,
          measureType: item.measureType,
          netPrice: item.netPrice,
          origin: Origin.Manual,
          priceOrigin: item.priceOrigin,
          priceQuantity: item.priceQuantity || 1,
          quantity: item.quantity,
          sizeString: item.size,
          unitPrice: item.unitPrice,
          upc: item.itemProps?.upc,
          tsi: item.itemProps?.tsi,
        }) as DesignationComponent
    );
  }

  private determineSize(componentName: string): string {
    return componentName && componentName !== 'NULL' && componentName !== 'Not Specified' ? componentName : 'No Size';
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

  private setLaborHours(component, laborUnits: LaborUnits) {
    let laborValues = component.labor?.laborValues;
    let laborHours = 0;

    if (component.accubid?.labor) {
      laborHours = component.accubid.labor;
    }
    if (component.labor?.value) {
      laborHours = component.labor.value;
    }

    // The setting of labor is different for custom items because we have support for labor2 and labor3
    const isCustomLibrary = component.source === AssemblyItemSourceType.ContentListManager;
    return isCustomLibrary
      ? this.laborHelperService.getCustomItemLaborValueFromLaborValues(laborHours, laborValues, laborUnits)
      : discoveryItemMapper.laborHoursFromLaborValue(laborHours, laborValues, laborUnits);
  }
}
