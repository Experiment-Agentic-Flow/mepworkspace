import { Injectable } from '@angular/core';
import { AssemblyType, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { EstimateLineItem, Origin } from '@hcworkspace/hcui/estimate-takeoff/model';
import { Guid } from 'guid-typescript';
import { combineLatest } from 'rxjs';
import { map, switchMap, take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class TakeoffContentService {
  constructor(private estimateTakeoffFacade: EstimateTakeoffFacade, private stateService: StateService) {}

  prepareContentForTakeoff(contentItemId: string, contentProviderKey: string) {
    const contentProvider$ = this.stateService.contentProviders$.pipe(
      take(1),
      map((providers) => providers.find((provider) => provider.providerKey === contentProviderKey))
    );

    contentProvider$.pipe();
    combineLatest([
      this.stateService.selectedEstimateId$,
      this.stateService.selectedDrawing$,
      contentProvider$,
      this.stateService.splitPriceAndLaborUnitEnabled$,
    ])
      .pipe(
        take(1),
        switchMap(([selectedEstimateId, selectedDrawing, contentProvider, isPriceLaborSplitEnabled]) => {
          return contentProvider.getContentDetails(contentItemId).pipe(
            map((contentItem) => {
              const drawingId = selectedDrawing === undefined ? selectedEstimateId : selectedDrawing.id;
              const drawingName = selectedDrawing?.name;
              const estimateLineItem = this.mapToEstimateLine(
                contentItem,
                selectedEstimateId,
                drawingId,
                drawingName,
                isPriceLaborSplitEnabled
              );
              estimateLineItem.children = contentItem.children?.map((component) =>
                this.mapToEstimateLine(component, selectedEstimateId, drawingId, drawingName, isPriceLaborSplitEnabled)
              );
              estimateLineItem.assemblyType =
                estimateLineItem.children != null ? this.getAssemblyType(estimateLineItem) : null;
              return { estimateLineItem, availableSizes: contentItem.availableSizes || [] };
            })
          );
        })
      )
      .subscribe(({ estimateLineItem, availableSizes }) => {
        this.estimateTakeoffFacade.setAvailableLineItemSizes(availableSizes);
        this.estimateTakeoffFacade.setSelectedLineItem(estimateLineItem);
      });
  }

  private mapToEstimateLine(
    contentItem: ContentItem,
    estimateId,
    drawingId = null,
    drawingName = null,
    isPriceLaborSplitEnabled
  ) {
    const estimateLineItem: EstimateLineItem = {
      assemblyType: contentItem.assemblyType,
      id: Guid.create().toString(),
      itemId: contentItem.itemId,
      itemDescription: contentItem.itemDescription,
      catalog: contentItem.catalog,
      discountMultiplier: 1,
      drawingId: drawingId,
      drawingName: drawingName,
      estimateId: estimateId,
      itemType: contentItem.itemType,
      labor: contentItem.laborHours,
      manufacturer: contentItem.manufacturerName,
      catalogNumber: contentItem.catalogNumber,
      material: contentItem.materialName,
      measureType: contentItem.measureType,
      origin: Origin.Manual,
      priceQuantity: isPriceLaborSplitEnabled ? contentItem.priceQuantity || 1 : 0,
      laborQuantity: isPriceLaborSplitEnabled ? contentItem.laborQuantity || 1 : 0,
      priceLaborUnit: !isPriceLaborSplitEnabled ? contentItem.priceLaborUnit || 1 : 0,
      priceLaborUnitDisplayValue: this.generatePriceLaborUnitDisplayValue(contentItem, isPriceLaborSplitEnabled),
      quantity: contentItem.quantity ?? 0,
      sizeString: contentItem.size,
      sizes:
        contentItem.availableSizes != null
          ? contentItem.availableSizes.map((availableSizes) => availableSizes.size)
          : [],
      unitPrice: contentItem.unitPrice,
      wbsMetadata: undefined,
      isAssembly: contentItem.children?.length > 0,
      assemblyItemFrequency: contentItem.assemblyItemFrequency,
      assemblyItemQuantity: contentItem.quantity,
      // Calculated server side
      laborTotal: 0,
      netPrice: 0,
      priceTotal: 0,
    };

    if (estimateLineItem.isAssembly && estimateLineItem.quantity === 0) {
      estimateLineItem.quantity = undefined;
    }

    return estimateLineItem;
  }

  private getAssemblyType(estimateLineItem: EstimateLineItem) {
    let isCountOnly = true;
    let isLengthOnly = true;
    estimateLineItem.children.forEach((child) => {
      child.measureType === ItemMeasureType.Count ? (isLengthOnly = false) : (isCountOnly = false);
    });

    return isCountOnly ? AssemblyType.Count : isLengthOnly ? AssemblyType.Length : AssemblyType.LengthAndCount;
  }

  private generatePriceLaborUnitDisplayValue(contentItem: ContentItem, isPriceLaborSplitEnabled) {
    if (!isPriceLaborSplitEnabled && contentItem.priceLaborUnit > 0) {
      return `${contentItem.priceLaborUnit} ${contentItem.priceLaborUnitMeasure}`;
    }
    return '';
  }
}
