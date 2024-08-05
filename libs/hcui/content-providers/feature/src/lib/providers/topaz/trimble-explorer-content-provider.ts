import { inject, Injectable } from '@angular/core';
import { ContentItem, ContentProvider, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { TOPAZ_COMPONENT_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { filter, map, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { ComponentPropertyMapper } from '../../utils/component-property-mapper';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TrimbleContentExplorerFacade } from '@hcworkspace/shared/estimating/item-library/data-access';
import { combineLatest, Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TrimbleExplorerContentProvider implements ContentProvider {
  providerKey = TOPAZ_COMPONENT_PROVIDER_KEY;
  providerName = 'Trade Service';
  laborUnits = LaborUnits.TrimbleLabor;
  private readonly discoverySearchService = inject(DiscoverySearchService);
  private readonly componentPropertyMapper = inject(ComponentPropertyMapper);
  private readonly estimateApi = inject(EstimatesApi);
  private readonly trimbleContentExplorerFacade = inject(TrimbleContentExplorerFacade);

  getContentDetails(itemId: string): Observable<ContentItem> {
    // Ensure listId is loaded
    return this.trimbleContentExplorerFacade.listId$.pipe(
      // If listId is not available, call loadList and wait for listId to be available
      switchMap((listId) => {
        if (!listId) {
          this.trimbleContentExplorerFacade.loadList();
          return this.trimbleContentExplorerFacade.listId$.pipe(
            filter((id) => !!id) // Wait until listId is available
          );
        }
        return of(listId);
      }),
      // Once listId is available, call getExtendedData with itemId
      tap(() => {
        this.trimbleContentExplorerFacade.getExtendedData([itemId]);
      }),
      // Combine extendedData$ and getItemDetails observables
      switchMap(() =>
        combineLatest([
          this.discoverySearchService.getItemDetails(itemId),
          this.trimbleContentExplorerFacade.extendedData$,
          this.estimateApi.laborUnits$,
        ])
      ),
      // Transform the combined data into a ContentItem
      map(([itemDetails, extendedData, laborUnits]) => {
        console.log('Extended Data:', extendedData);
        console.log('Item Details:', itemDetails);
        const discoveryItem = discoveryItemMapper.mapToDiscoveryItem(itemDetails, laborUnits);

        const item: ContentItem = {
          itemDescription: discoveryItem.itemDescription,
          size: discoveryItem.size,
          measureType: discoveryItem.measureType === 'Length' ? ItemMeasureType.Length : ItemMeasureType.Count,
          laborHours: discoveryItem.laborHours,
          unitPrice: discoveryItem.unitPrice,
          itemId: itemId,
          manufacturerName: discoveryItem.manufacturerName,
          catalogNumber: discoveryItem.catalogNumber,
          itemType: discoveryItem.itemType,
          installationType: discoveryItem.installationType,
          priceQuantity: discoveryItem.priceQuantity,
          laborQuantity: discoveryItem.laborQuantity,
          catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
          laborValues: discoveryItem.laborValues,
          itemProps: this.componentPropertyMapper.mapDiscoveryItemToComponent(discoveryItem) || {},
        };

        return item;
      })
    );
  }
  // return this.discoverySearchService.getItemDetails(itemId).pipe(
  //   withLatestFrom(this.estimateApi.laborUnits$),
  //   map(([response, laborUnits]) => {
  //     const discoveryItem = discoveryItemMapper.mapToDiscoveryItem(response, laborUnits);

  //     const item: ContentItem = {
  //       itemDescription: discoveryItem.itemDescription,
  //       size: discoveryItem.size,
  //       measureType: discoveryItem.measureType === 'Length' ? ItemMeasureType.Length : ItemMeasureType.Count,
  //       laborHours: discoveryItem.laborHours,
  //       unitPrice: discoveryItem.unitPrice,
  //       itemId: itemId,
  //       manufacturerName: discoveryItem.manufacturerName,
  //       catalogNumber: discoveryItem.catalogNumber,
  //       itemType: discoveryItem.itemType,
  //       installationType: discoveryItem.installationType,
  //       priceQuantity: discoveryItem.priceQuantity,
  //       laborQuantity: discoveryItem.laborQuantity,
  //       catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
  //       laborValues: discoveryItem.laborValues,
  //       itemProps: this.componentPropertyMapper.mapDiscoveryItemToComponent(discoveryItem) || {},
  //     };

  //     return item;
  //   })
  // );
}
