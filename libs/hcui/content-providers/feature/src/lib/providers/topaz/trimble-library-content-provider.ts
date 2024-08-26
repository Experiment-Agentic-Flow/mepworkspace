import { inject, Injectable } from '@angular/core';
import { ContentItem, ContentProvider, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { TOPAZ_COMPONENT_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { filter, switchMap, take, withLatestFrom } from 'rxjs/operators';
import { ComponentPropertyMapper } from '../../utils/component-property-mapper';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Observable } from 'rxjs';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { TrimbleContentListItem } from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';

@Injectable({ providedIn: 'root' })
export class TrimbleLibraryContentProvider implements ContentProvider {
  providerKey = TOPAZ_COMPONENT_PROVIDER_KEY;
  providerName = 'Trade Service';
  laborUnits = LaborUnits.TrimbleLabor;
  private readonly discoverySearchService = inject(DiscoverySearchService);
  private readonly componentPropertyMapper = inject(ComponentPropertyMapper);
  private readonly estimateApi = inject(EstimatesApi);
  private readonly trimbleContentExplorerApi = inject(TrimbleContentExplorerApi);

  getContentDetails(itemId: string): Observable<ContentItem> {
    const itemDetails$ = this.discoverySearchService.getItemDetails(itemId);
    return itemDetails$.pipe(
      withLatestFrom(this.estimateApi.laborUnits$),
      switchMap(([itemDetails, laborUnits]) => {
        return this.setCustomProperties(itemId, itemDetails, laborUnits).then((updatedItem) => {
          return updatedItem;
        });
      })
    );
  }

  private setCustomProperties(
    itemId: string,
    itemDetails: DiscoveryItemResponse,
    laborUnits: LaborUnits
  ): Promise<ContentItem> {      
    this.trimbleContentExplorerApi.getExtendedData([itemId]);

    return new Promise((resolve, reject) => {
      this.trimbleContentExplorerApi.extendedData$
        .pipe(
          filter((extendedData) => !!extendedData),
          take(1)
        )
        .subscribe((extendedData) => {
          const discoveryItem = discoveryItemMapper.mapToDiscoveryItem(itemDetails, laborUnits);
          const useCompanyDefinedValues = this.useCompanyDefinedValues(extendedData);
          const netPrice = useCompanyDefinedValues ? extendedData[0].itemProps.netPrice : discoveryItem.unitPrice;
          const discountMultiplier = useCompanyDefinedValues ? extendedData[0].itemProps.discountMultiplier : 1;
          const priceOrigin = useCompanyDefinedValues ? PriceOrigin.CompanyDefined : null;
          const item: ContentItem = {
            itemDescription: discoveryItem.itemDescription,
            size: discoveryItem.size,
            measureType: discoveryItem.measureType === 'Length' ? ItemMeasureType.Length : ItemMeasureType.Count,
            laborHours: discoveryItem.laborHours,
            unitPrice: discoveryItem.unitPrice,
            netPrice,
            itemId,
            manufacturerName: discoveryItem.manufacturerName,
            catalogNumber: discoveryItem.catalogNumber,
            itemType: discoveryItem.itemType,
            installationType: discoveryItem.installationType,
            material: discoveryItem.material,
            color: discoveryItem.color,
            finish: discoveryItem.finish,  
            priceQuantity: discoveryItem.priceQuantity,
            laborQuantity: discoveryItem.laborQuantity,
            catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
            laborValues: discoveryItem.laborValues,
            itemProps: this.componentPropertyMapper.mapDiscoveryItemToComponent(discoveryItem) || {},
            priceOrigin,
            discountMultiplier,
          };

          resolve(item);
        });
    });
  }

  private useCompanyDefinedValues(extendedData: TrimbleContentListItem[]): boolean {
    return (
      extendedData.length > 0 &&
      (extendedData[0].itemProps.netPriceManuallyChanged || extendedData[0].itemProps.discountMultiplierManuallyChanged)
    );
  }
}
