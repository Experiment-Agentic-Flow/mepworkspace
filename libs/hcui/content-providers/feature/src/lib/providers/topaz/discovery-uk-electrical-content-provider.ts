import { Injectable } from '@angular/core';
import { ContentItem, ContentProvider, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import {
  TOPAZ_COMPONENT_PROVIDER_KEY,
  TopazComponentProvider,
} from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { map } from 'rxjs/operators';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import { ContentPropertyMapper } from '../../utils/content-property-mapper';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class DiscoveryUKElectricalContentProvider implements ContentProvider {
  providerKey = TOPAZ_COMPONENT_PROVIDER_KEY;
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(
    private discoverySearchService: DiscoverySearchService,
    private topazComponentSearchConfigFactory: ComponentSearchConfigFactory,
    private componentPropertyMapper: ContentPropertyMapper
  ) {
    this.topazComponentSearchConfigFactory.getSearchConfig(TopazComponentProvider.ElectricalUK).subscribe((config) => {
      this.contentSearchConfig = config;
    });
  }

  getContentDetails(itemId: string) {
    return this.discoverySearchService.getItemDetails(itemId).pipe(
      map((response) => {
        const discoveryItem = discoveryItemMapper.mapToDiscoveryItem(response);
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
          priceQuantity: discoveryItem.priceQuantity,
          laborQuantity: discoveryItem.laborQuantity,
          catalog: TOPAZ_COMPONENT_PROVIDER_KEY,

          itemProps: this.componentPropertyMapper.mapComponentProperties(discoveryItem),
        };
        return item;
      })
    );
  }
}
