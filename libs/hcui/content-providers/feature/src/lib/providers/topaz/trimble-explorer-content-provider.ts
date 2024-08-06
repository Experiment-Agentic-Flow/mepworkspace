import { inject, Injectable } from '@angular/core';
import { ContentItem, ContentProvider, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { TOPAZ_COMPONENT_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { filter, map, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { ComponentPropertyMapper } from '../../utils/component-property-mapper';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { combineLatest, Observable, of } from 'rxjs';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { TrimbleContentListItem } from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';

@Injectable({ providedIn: 'root' })
export class TrimbleExplorerContentProvider implements ContentProvider {
  providerKey = TOPAZ_COMPONENT_PROVIDER_KEY;
  providerName = 'Trade Service';
  laborUnits = LaborUnits.TrimbleLabor;
  private readonly discoverySearchService = inject(DiscoverySearchService);
  private readonly componentPropertyMapper = inject(ComponentPropertyMapper);
  private readonly estimateApi = inject(EstimatesApi);
  private readonly trimbleContentExplorerApi = inject(TrimbleContentExplorerApi);

  getContentDetails(itemId: string): Observable<ContentItem> {
    this.trimbleContentExplorerApi.getExtendedData([itemId]);

    return combineLatest([
      this.discoverySearchService.getItemDetails(itemId),
      this.trimbleContentExplorerApi.extendedData$,
      this.estimateApi.laborUnits$,
    ]).pipe(
      map(([itemDetails, extendedData, laborUnits]) => {
        console.log('Item ID:', itemId);
        console.log('Extended Data:', extendedData);
        console.log('Item Details:', itemDetails);

        const discoveryItem = discoveryItemMapper.mapToDiscoveryItem(itemDetails, laborUnits);
        const useCompanyDefinedValues = this.useCompanyDefinedValues(extendedData);
        const unitPrice = useCompanyDefinedValues ? extendedData[0].itemProps.netPrice : discoveryItem.unitPrice;
        const discountMultiplier = useCompanyDefinedValues ? extendedData[0].itemProps.discountMultiplier : 1;
        const priceOrigin = useCompanyDefinedValues ? PriceOrigin.CompanyDefined : null;
        const item: ContentItem = {
          itemDescription: discoveryItem.itemDescription,
          size: discoveryItem.size,
          measureType: discoveryItem.measureType === 'Length' ? ItemMeasureType.Length : ItemMeasureType.Count,
          laborHours: discoveryItem.laborHours,
          unitPrice,
          itemId,
          manufacturerName: discoveryItem.manufacturerName,
          catalogNumber: discoveryItem.catalogNumber,
          itemType: discoveryItem.itemType,
          installationType: discoveryItem.installationType,
          priceQuantity: discoveryItem.priceQuantity,
          laborQuantity: discoveryItem.laborQuantity,
          catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
          laborValues: discoveryItem.laborValues,
          itemProps: this.componentPropertyMapper.mapDiscoveryItemToComponent(discoveryItem) || {},
          priceOrigin,
          discountMultiplier
        };

        return item;
      })
    );
  }

  private useCompanyDefinedValues(extendedData: TrimbleContentListItem[]): boolean {
    return (
      extendedData.length > 0 &&
      (extendedData[0].itemProps.netPriceManuallyChanged || extendedData[0].itemProps.discountMultiplierManuallyChanged)
    );
  }
}
