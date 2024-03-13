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
import { map, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../aplication-services/state.service';
import { CtuiContentProvidersFeatureModule } from '../../ctui-content-providers-feature.module';
import { ModelSourcesTemplateComponent } from '../../templates/model-sources-template.component';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable({ providedIn: CtuiContentProvidersFeatureModule })
export class DiscoveryNAElectricalContentProvider implements ContentProvider {
  providerKey = TOPAZ_COMPONENT_PROVIDER_KEY;
  contentSearchConfig: ContentSearchProviderConfig;
  hasCT_Access3DViewerFF = false;

  constructor(
    private discoverySearchService: DiscoverySearchService,
    private topazComponentSearchConfigFactory: ComponentSearchConfigFactory,
    private stateService: StateService
  ) {
    this.topazComponentSearchConfigFactory
      .getSearchConfig(TopazComponentProvider.ElectricalNA, LaborUnits.TrimbleLabor)
      .pipe(withLatestFrom(this.stateService.access3DViewer$))
      .subscribe(([config, access3DViewer]) => {
        if (access3DViewer) {
          config.components.resultsComponent.componentConfig.gridOptions.columns = [
            {
              dataField: 'modelSources',
              caption: '3D',
              width: 48,
              customCellTemplate: {
                templateName: 'modelSourcesCell',
                component: ModelSourcesTemplateComponent,
              },
            },
            ...config.components.resultsComponent.componentConfig.gridOptions.columns,
          ];
        }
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
        };
        return item;
      })
    );
  }
}
