import { Injectable } from '@angular/core';
import {
  AssemblyType,
  Catalog,
  ContentItem,
  ContentProvider,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { combineLatest, of } from 'rxjs';
import { map, switchMap, take, catchError } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class TakeoffContentService {
  constructor(
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private stateService: StateService,
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {}

  prepareContentForTakeoff(contentItemId: string, catalog: Catalog) {
    const contentProvider$ = this.stateService.contentProviders$.pipe(
      take(1),
      map((providers) =>
        providers.find(
          (provider) =>
            provider.providerKey === (catalog === Catalog.TopazNaElectrical ? Catalog.TopazComponent : catalog)
        )
      )
    );

    combineLatest([this.stateService.selectedEstimateId$, this.stateService.selectedDrawing$, contentProvider$])
      .pipe(
        take(1),
        switchMap(([selectedEstimateId, selectedDrawing, contentProvider]) => {
          if (contentProvider) {
            return contentProvider.getContentDetails(contentItemId).pipe(
              map((contentItem) => {
                const drawingId = selectedDrawing === undefined ? selectedEstimateId : selectedDrawing.id;
                const drawingName = selectedDrawing?.name;
                const estimateLineItem = this.mapToEstimateLine(
                  contentItem,
                  selectedEstimateId,
                  drawingId,
                  drawingName
                );
                estimateLineItem.children = contentItem.children?.map((component) =>
                  this.mapToEstimateLine(component, selectedEstimateId, drawingId, drawingName)
                );
                estimateLineItem.assemblyType =
                  estimateLineItem.children != null ? this.getAssemblyType(estimateLineItem) : null;
                return { estimateLineItem, availableSizes: contentItem.availableSizes || [] };
              })
            );
          } else {
            this.toastService.error(
              this.translocoService.translate('estimateTakeoffFeature.addItem.takeoffFavoritesLuckinsError')
            );
            return of();
          }
        })
      )
      .subscribe(({ estimateLineItem, availableSizes }) => {
        this.estimateTakeoffFacade.setAvailableLineItemSizes(availableSizes);
        this.estimateTakeoffFacade.setSelectedLineItem(estimateLineItem);
      });
  }

  private mapToEstimateLine(contentItem: ContentItem, estimateId, drawingId = null, drawingName = null) {
    const estimateLineItem: EstimateLineItem = {
      assemblyType: contentItem.assemblyType,
      id: Guid.create().toString(),
      itemId: contentItem.itemId,
      itemDescription: contentItem.itemDescription,
      catalog: contentItem.catalog as Catalog,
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
      priceQuantity: contentItem.priceQuantity || 1,
      laborQuantity: contentItem.laborQuantity || 1,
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
}
