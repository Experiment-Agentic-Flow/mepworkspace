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
import { LaborHelper } from '../utils/labor-helper';
import { LaborCustomDataField } from '../utils/labor-custom-data-field';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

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
    this.licenseApi.getFeatureFlagStatus(FeatureFlags.TruEst_DEV_MultipleLaborColumns).pipe(takeUntilDestroyed()).subscribe(featureFlagMultipleLabor => {
      this.featureFlagMultipleLaborColumns = featureFlagMultipleLabor;
    })
  }

  getContentDetails(itemId: string): Observable<ContentItem> {
    return this.contentListManagementService.getItem(itemId).pipe(
      withLatestFrom(this.estimateApi.selectedEstimate$),
      map(([itemLibraryItem, selectedEstimate]) => {
        
        // when featureFlagMultipleLaborColumns is true we should use labor unit from selected estimate, otherwise if it is false we should use the default one 
        const labourHoursValue = LaborHelper.getCustomItemLaborValueFromItemProps(itemLibraryItem.itemProps, selectedEstimate.laborUnits, !this.featureFlagMultipleLaborColumns);
        const item = {
          itemDescription: itemLibraryItem.description,
          size: itemLibraryItem.itemProps.size,
          measureType: itemLibraryItem.itemProps.measureType,
          priceQuantity: itemLibraryItem.itemProps.priceQuantity || 1,
          laborQuantity: itemLibraryItem.itemProps.laborQuantity || 1,
          itemId: itemLibraryItem.id,
          manufacturerName: itemLibraryItem.itemProps.manufacturer,
          catalogNumber: itemLibraryItem.itemProps.catalogNumber,
          laborHours: labourHoursValue,
          unitPrice: itemLibraryItem.itemProps.unitPrice || 0,
          itemType: itemLibraryItem.itemProps.itemType,
          materialName: itemLibraryItem.itemProps.material,
          catalog: Catalog.ItemLibrary,

          itemProps: this.componentPropertyMapper.mapLibraryItemToComponent(itemLibraryItem, labourHoursValue) || {},
        };
        return item;
      })
    );
  }
}
