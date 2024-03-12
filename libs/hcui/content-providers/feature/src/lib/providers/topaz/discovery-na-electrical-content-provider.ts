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
import { map, takeWhile } from 'rxjs/operators';
import { ComponentPropertyMapper } from '../../utils/component-property-mapper';
import { StateService } from '../../application-services/state.service';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable({ providedIn: 'root' })
export class DiscoveryNAElectricalContentProvider implements ContentProvider {
  providerKey = TOPAZ_COMPONENT_PROVIDER_KEY;
  providerName = 'Trade Service';
  contentSearchConfig: ContentSearchProviderConfig;
  private laborUnits: LaborUnits;

  constructor(
    private discoverySearchService: DiscoverySearchService,
    private topazComponentSearchConfigFactory: ComponentSearchConfigFactory,
    private componentPropertyMapper: ComponentPropertyMapper,
    private stateService: StateService
  ) {
    this.stateService.laborUnits$.subscribe((laborUnits) => {
      this.laborUnits = laborUnits;
      this.topazComponentSearchConfigFactory
        .getSearchConfig(TopazComponentProvider.ElectricalNA, this.laborUnits)
        .subscribe((config) => {
          this.contentSearchConfig = config;
        });
    });
  }

  getContentDetails(itemId: string) {
    return this.discoverySearchService.getItemDetails(itemId).pipe(
      map((response) => {
        const discoveryItem = discoveryItemMapper.mapToDiscoveryItem(response, this.laborUnits);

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
}
