import { Injectable } from '@angular/core';
import {
  Catalog,
  ContentItem,
  ContentProvider,
} from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';
import { map, withLatestFrom } from 'rxjs/operators';
import { ComponentPropertyMapper } from '../utils/component-property-mapper';
import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlags } from '../utils/flags';
import { LaborHelperService } from '../utils/labor-helper.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { PriceOrigin } from '@hcworkspace/takeoff/estimate/model';

@Injectable({ providedIn: 'root' })
export class ItemLibraryContentProvider implements ContentProvider {
  providerKey = Catalog.ItemLibrary;
  estimateLabor = undefined;
  private featureFlagMultipleLaborColumns = false;
  private featureMigrateLegacyItems = false;

  constructor(
    private contentListManagementService: ContentListManagementService,
    private componentPropertyMapper: ComponentPropertyMapper,
    private estimateApi: EstimatesApi,
    private featureFlagsApi: FeatureFlagsApi,
    private laborHelperService: LaborHelperService
  ) {
    this.featureFlagsApi.getFeatureFlagStatus(FeatureFlags.TruEst_DEV_MultipleLaborColumns).pipe(takeUntilDestroyed()).subscribe(featureFlagMultipleLabor => {
      this.featureFlagMultipleLaborColumns = featureFlagMultipleLabor;
    })

    this.featureFlagsApi.getFeatureFlagStatus(FeatureFlags.TruEst_DEV_MigrateLegacyItems).pipe(takeUntilDestroyed()).subscribe(featureMigrateLegacyItems => {
      this.featureMigrateLegacyItems = featureMigrateLegacyItems;
    })
  }

  getContentDetails(itemId: string): Observable<ContentItem> {
    return this.contentListManagementService.getItem(itemId).pipe(
      withLatestFrom(this.estimateApi.selectedEstimate$),
      map(([itemLibraryItem, selectedEstimate]) => {
        // when featureFlagMultipleLaborColumns is true we should use labor unit from selected estimate, otherwise if it is false we should use the default one 
        const labourHoursValue = this.laborHelperService.getCustomItemLaborValueFromItemProps(itemLibraryItem.itemProps, !!selectedEstimate ? selectedEstimate.laborUnits : LaborUnits.TrimbleLabor, !this.featureFlagMultipleLaborColumns);
        const item: ContentItem = {
          itemDescription: itemLibraryItem.description,
          size: itemLibraryItem.itemProps.size,
          measureType: itemLibraryItem.itemProps.measureType,
          priceQuantity: itemLibraryItem.itemProps.priceQuantity || 1,
          laborQuantity: itemLibraryItem.itemProps.laborQuantity || 1,
          itemId: itemLibraryItem.id,
          manufacturerName: itemLibraryItem.itemProps.manufacturer,
          catalogNumber: itemLibraryItem.itemProps.catalogNumber,
          laborHours: labourHoursValue,
          laborValues: this.featureFlagMultipleLaborColumns ? {
            labor2Hours: itemLibraryItem.itemProps.labor2Hours || 0,
            labor3Hours: itemLibraryItem.itemProps.labor3Hours || 0,
            laborHours: itemLibraryItem.itemProps.laborHours || 0,
            necaNormal: itemLibraryItem.itemProps.necaNormal || 0,
            necaDifficult: itemLibraryItem.itemProps.necaDifficult || 0,
            necaVeryDifficult: itemLibraryItem.itemProps.necaVeryDifficult || 0
          } : undefined,
          unitPrice: itemLibraryItem.itemProps.unitPrice || 0,
          netPrice: itemLibraryItem.itemProps.netPrice,
          discountMultiplier: itemLibraryItem.itemProps.discountMultiplier,
          itemType: itemLibraryItem.itemProps.itemType,
          materialName: itemLibraryItem.itemProps.material,
          catalog: Catalog.ItemLibrary,

          itemProps: this.componentPropertyMapper.mapLibraryItemToComponent(itemLibraryItem, labourHoursValue) || {},
        };

        if(this.featureMigrateLegacyItems) {
          item.priceOrigin = PriceOrigin.CompanyDefined;
        }

        return item;
      })
    );
  }
}
