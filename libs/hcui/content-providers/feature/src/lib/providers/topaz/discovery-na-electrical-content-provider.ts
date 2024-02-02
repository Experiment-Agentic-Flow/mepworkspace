import { Inject, Injectable } from '@angular/core';
import { ContentItem, ContentProvider, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import {
  TopazComponentProvider,
  TOPAZ_COMPONENT_PROVIDER_KEY,
} from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { map, takeWhile } from 'rxjs/operators';
import { ComponentPropertyMapper } from '../../utils/component-property-mapper';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Injectable({ providedIn: 'root' })
export class DiscoveryNAElectricalContentProvider implements ContentProvider {
  providerKey = TOPAZ_COMPONENT_PROVIDER_KEY;
  providerName = "Trade Service"
  contentSearchConfig: ContentSearchProviderConfig;
  isFeatureNECALabor$: Observable<boolean>;
  isAlive: boolean;
  isNECAFeatureFlag = false;

  constructor(
    private discoverySearchService: DiscoverySearchService,
    private topazComponentSearchConfigFactory: ComponentSearchConfigFactory,
    private componentPropertyMapper: ComponentPropertyMapper,
    private stateService: StateService,
  ) {
    this.isAlive = true;
    this.topazComponentSearchConfigFactory.getSearchConfig(TopazComponentProvider.ElectricalNA).subscribe((config) => {
      this.contentSearchConfig = config;
    });
    this.isFeatureNECALabor$ = this.stateService.featureNECALabor$;

    this.isFeatureNECALabor$.pipe(takeWhile(() => this.isAlive))
    .subscribe((result) => {
      this.isNECAFeatureFlag = result;
    });
  }

  getContentDetails(itemId: string) {
    return this.discoverySearchService.getItemDetails(itemId).pipe(
      map((response) => {
        const discoveryItem = discoveryItemMapper.mapToDiscoveryItem(response);
        
        let item;
        if (this.isNECAFeatureFlag) {
          item = {
            itemDescription: discoveryItem.itemDescription,
            size: discoveryItem.size,
            measureType: discoveryItem.measureType === 'Length' ? ItemMeasureType.Length : ItemMeasureType.Count,
            laborHours: discoveryItem.laborHours,
            unitPrice: discoveryItem.unitPrice,
            itemId: itemId,
            manufacturerName: discoveryItem.manufacturerName,
            catalogNumber: discoveryItem.catalogNumber,
            itemType: discoveryItem.itemType,
            priceQuantity: discoveryItem.priceQuantity,
            laborQuantity: discoveryItem.laborQuantity,
            catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
            laborValues: discoveryItem.laborValues,
  
            itemProps: this.componentPropertyMapper.mapDiscoveryItemToComponent(discoveryItem) || {},
          };
        }
        
        //Changed from ContentItem
        item = {
          itemDescription: discoveryItem.itemDescription,
          size: discoveryItem.size,
          measureType: discoveryItem.measureType === 'Length' ? ItemMeasureType.Length : ItemMeasureType.Count,
          laborHours: discoveryItem.laborHours,
          unitPrice: discoveryItem.unitPrice,
          itemId: itemId,
          manufacturerName: discoveryItem.manufacturerName,
          catalogNumber: discoveryItem.catalogNumber,
          itemType: discoveryItem.itemType,
          priceQuantity: discoveryItem.priceQuantity,
          laborQuantity: discoveryItem.laborQuantity,
          catalog: TOPAZ_COMPONENT_PROVIDER_KEY,

          itemProps: this.componentPropertyMapper.mapDiscoveryItemToComponent(discoveryItem) || {},
        } as ContentItem;
        return item;
      })
    );
  }
}
