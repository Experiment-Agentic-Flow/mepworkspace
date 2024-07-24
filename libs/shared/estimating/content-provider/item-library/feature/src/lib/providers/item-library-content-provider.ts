import { Injectable } from '@angular/core';
import {
  Catalog,
  ContentItem,
  ContentProvider,
} from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';
import { map, take, withLatestFrom } from 'rxjs/operators';
import { ComponentPropertyMapper } from '../utils/component-property-mapper';
import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { FeatureFlags } from '../utils/flags';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable({ providedIn: 'root' })
export class ItemLibraryContentProvider implements ContentProvider {
  providerKey = Catalog.ItemLibrary;
  estimateLabor = undefined;
  private featureFlagMultipleLaborColumns = false;

  constructor(
    private contentListManagementService: ContentListManagementService,
    private componentPropertyMapper: ComponentPropertyMapper,
    private estimateApi: EstimatesApi,
    private licenseApi: LicenseApi
  ) {
    this.licenseApi.getFeatureFlagStatus(FeatureFlags.TruEst_DEV_MultipleLaborColumns).pipe(take(1)).subscribe(featureFlagMultipleLabor => {
      this.featureFlagMultipleLaborColumns = featureFlagMultipleLabor;
    })

  }

  getContentDetails(itemId: string): Observable<ContentItem> {
    return this.contentListManagementService.getItem(itemId).pipe(
      withLatestFrom(this.estimateApi.selectedEstimate$),
      map(([itemLibraryItem, selectedEstimate]) => {

        let laborUnit = '';
        if (this.featureFlagMultipleLaborColumns) {

          switch (selectedEstimate?.laborUnits) {
            case LaborUnits.Labor3:
              laborUnit = 'labor3Hours';
              break;
            case LaborUnits.Labor2:
              laborUnit = 'labor2Hours';
              break;
            case LaborUnits.TrimbleLabor:
              laborUnit = 'laborHours';
              break;
            default:
              laborUnit = '';
              break;
          }
        } else {
          laborUnit = 'laborHours';
        }
        const item = {
          itemDescription: itemLibraryItem.description,
          size: itemLibraryItem.itemProps.size,
          measureType: itemLibraryItem.itemProps.measureType,
          priceQuantity: itemLibraryItem.itemProps.priceQuantity || 1,
          laborQuantity: itemLibraryItem.itemProps.laborQuantity || 1,
          itemId: itemLibraryItem.id,
          manufacturerName: itemLibraryItem.itemProps.manufacturer,
          catalogNumber: itemLibraryItem.itemProps.catalogNumber,
          laborHours: itemLibraryItem.itemProps[laborUnit] || 0,
          unitPrice: itemLibraryItem.itemProps.unitPrice || 0,
          itemType: itemLibraryItem.itemProps.itemType,
          materialName: itemLibraryItem.itemProps.material,
          catalog: Catalog.ItemLibrary,

          itemProps: this.componentPropertyMapper.mapLibraryItemToComponent(itemLibraryItem) || {},
        };
        return item;
      })
    );
  }
}
