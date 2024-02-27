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
import { map, switchMap, take } from 'rxjs/operators';
import { ComponentPropertyMapper } from '../../utils/component-property-mapper';
import { StateService } from '../../application-services/state.service';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable({ providedIn: 'root' })
export class DiscoveryNAMechanicalContentProvider implements ContentProvider {
  providerKey = TOPAZ_COMPONENT_PROVIDER_KEY;
  providerName = 'Trade Service';
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(
    private discoverySearchService: DiscoverySearchService,
    private topazComponentSearchConfigFactory: ComponentSearchConfigFactory,
    private componentPropertyMapper: ComponentPropertyMapper,
    private stateService: StateService
  ) {
    this.topazComponentSearchConfigFactory.getSearchConfig(TopazComponentProvider.MechanicalNA).subscribe((config) => {
      this.contentSearchConfig = config;
    });
  }

  getContentDetails(itemId: string) {
    return this.stateService.selectedEstimate$.pipe(
      take(1),
      switchMap((selectedEstimate) =>
        this.discoverySearchService.getItemDetails(itemId).pipe(
          map((response) => {
            const discoveryItem = discoveryItemMapper.mapToDiscoveryItem(response);
            const item: ContentItem = {
              itemDescription: discoveryItem.itemDescription,
              size: discoveryItem.size,
              measureType: discoveryItem.measureType === 'Length' ? ItemMeasureType.Length : ItemMeasureType.Count,
              laborHours: this.setLaborHours(selectedEstimate.laborUnits, discoveryItem.laborHours),
              unitPrice: discoveryItem.unitPrice,
              itemId: itemId,
              manufacturerName: discoveryItem.manufacturerName,
              catalogNumber: discoveryItem.catalogNumber,
              itemType: discoveryItem.itemType,
              installationType: discoveryItem.installationType,
              priceQuantity: discoveryItem.priceQuantity,
              laborQuantity: discoveryItem.laborQuantity,
              catalog: TOPAZ_COMPONENT_PROVIDER_KEY,

              itemProps: this.componentPropertyMapper.mapDiscoveryItemToComponent(discoveryItem) || {},
            };
            return item;
          })
        )
      )
    );
  }

  private setLaborHours(selectedEstimateLaborUnit: LaborUnits, laborHours: number) {
    switch (selectedEstimateLaborUnit) {
      case LaborUnits.MCAALabor:
        return laborHours;
      case LaborUnits.TrimbleLabor:
        return laborHours * 0.75;
      default:
        return laborHours;
    }
  }
}
