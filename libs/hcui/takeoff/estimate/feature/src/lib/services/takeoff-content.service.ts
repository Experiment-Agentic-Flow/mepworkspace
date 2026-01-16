import { Injectable } from '@angular/core';
import { AssemblyType, Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { Guid } from 'guid-typescript';
import { combineLatest } from 'rxjs';
import { map, switchMap, take } from 'rxjs/operators';
import { ContentProviderFactory } from './content-provider.factory';
@Injectable({
  providedIn: 'root',
})
export class TakeoffContentService {
  constructor(
    private estimateTakeoffFacade: EstimateTakeoffFacade, 
    private estimatesApi: EstimatesApi,
    private drawingsApi: DrawingsApi,
    private contentProviderFactory: ContentProviderFactory,
  ) {}

  prepareContentForTakeoff(contentItemId: string, catalog: Catalog) {
    const contentProvider$ = this.contentProviderFactory.contentProviders$.pipe(
      take(1),
      map((providers) =>
        providers.find(
          (provider) =>
            provider.providerKey === (catalog === Catalog.TopazNaElectrical ? Catalog.TopazComponent : catalog)
        )
      )
    );

    combineLatest([this.estimatesApi.selectedEstimateId$, this.drawingsApi.selectedDrawing$, contentProvider$])
      .pipe(
        take(1),
        switchMap(([selectedEstimateId, selectedDrawing, contentProvider]) => {
          return contentProvider.getContentDetails(contentItemId).pipe(
            map((contentItem) => {
              const drawingId = selectedDrawing === undefined ? selectedEstimateId : selectedDrawing.id;
              const estimateLineItem = this.mapToEstimateLine(contentItem, selectedEstimateId, drawingId);

              estimateLineItem.children = contentItem.children?.map((component) =>
                this.mapToEstimateLine(component, selectedEstimateId, drawingId)
              );
              estimateLineItem.assemblyType =
                estimateLineItem.assemblyType ??
                (estimateLineItem.children != null ? this.getAssemblyType(estimateLineItem) : null);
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

  private mapToEstimateLine(contentItem: ContentItem, estimateId, drawingId = null) {
    const estimateLineItem: EstimateLineItem = {
      assemblyType: contentItem.assemblyType,
      id: Guid.create().toString(),
      itemId: contentItem.itemId,
      itemDescription: contentItem.itemDescription,
      catalog: contentItem.catalog as Catalog,
      discountMultiplier: contentItem.discountMultiplier == null ? 1 : contentItem.discountMultiplier,
      drawingId: drawingId,
      estimateId: estimateId,
      itemType: contentItem.itemType,
      componentProperties: {
        installationType: contentItem.installationType,
        material: contentItem.material,
        color: contentItem.color,
        finish: contentItem.finish,
        upc: contentItem.itemProps?.upc,
        tsi: contentItem.itemProps?.tsi
      },
      labor: contentItem.laborHours,
      manufacturer: contentItem.manufacturerName,
      catalogNumber: contentItem.catalogNumber,
      material: contentItem.materialName,
      measureType: contentItem.measureType,
      origin: Origin.Manual,
      priceQuantity: contentItem.priceQuantity || 1,
      laborQuantity: contentItem.laborQuantity || 1,
      laborValues: contentItem.laborValues,
      quantity: contentItem.quantity ?? 0,
      sizeString: contentItem.size,
      sizes:
        contentItem.availableSizes != null
          ? contentItem.availableSizes.map((availableSizes) => availableSizes.size)
          : [],
      unitPrice: contentItem.unitPrice,
      wbsMetadata: undefined,
      isAssembly: contentItem.children?.length > 0,
      assemblyProperties: {
        itemFrequency: contentItem.assemblyItemFrequency,
        itemQuantity: contentItem.quantity,
        ...(contentItem.assemblyItemCalculationBase != null && {
          calculationBase: contentItem.assemblyItemCalculationBase,
        }),
      },

      netPrice: contentItem.netPrice,
      priceOrigin: contentItem.priceOrigin,
      laborOrigin: contentItem.laborOrigin,
      laborType: contentItem.laborType,

      // Calculated server side
      laborTotal: 0,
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
}
