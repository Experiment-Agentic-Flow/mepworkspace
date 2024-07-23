import { Injectable } from '@angular/core';
import { ContentItem, ContentProvider, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import {
  TopazComponentProvider,
  TOPAZ_COMPONENT_PROVIDER_KEY,
} from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { map } from 'rxjs/operators';
import { CtuiContentProvidersFeatureModule } from '../../ctui-content-providers-feature.module';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';


@Injectable({ providedIn: CtuiContentProvidersFeatureModule })
export class DiscoveryNAContentProvider implements ContentProvider {
  providerKey = TOPAZ_COMPONENT_PROVIDER_KEY;
  providerName = "Trade Service"
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(
    private discoverySearchService: DiscoverySearchService,
    private topazComponentSearchConfigFactory: ComponentSearchConfigFactory,
    private applicationSettingsApi: ApplicationSettingsApi,
  ) {
    this.topazComponentSearchConfigFactory.getSearchConfig(TopazComponentProvider.NA, LaborUnits.TrimbleLabor, this.applicationSettingsApi.region()).subscribe((config) => {
      this.contentSearchConfig = config;
    });
  }

  getContentDetails(itemId: string) {
    return this.discoverySearchService.getItemDetails(itemId).pipe(
      map((response) => {
        const discoveryItem = discoveryItemMapper.mapToDiscoveryItem(response, LaborUnits.TrimbleLabor);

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
          laborValues: {}, //laborValues: this.isNECAFeatureFlag ? discoveryItem.laborValues : {}, //TODO - cover this with David
        };

        return item;
      })
    );
  }
}
