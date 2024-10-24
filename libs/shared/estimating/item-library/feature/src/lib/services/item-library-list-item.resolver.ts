import { Injectable } from '@angular/core';
import { ContentListItemResolver, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { FEATURE_SCOPE_IDENTIFIER } from '../../feature-scope';
import { Observable, of } from 'rxjs';
import { FeatureFlags } from '../../../../flags';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Injectable()
export class ItemLibraryListItemResolver implements ContentListItemResolver {
  scope = FEATURE_SCOPE_IDENTIFIER;
  private featureMultipleLaborColumns = false;
  private featureMigrateLegacyItems = false;

  constructor(private featureFlagsApi: FeatureFlagsApi) {
    this.featureFlagsApi
      .getFeatureFlagStatus(FeatureFlags.TruEst_DEV_MultipleLaborColumns)
      .pipe(takeUntilDestroyed())
      .subscribe((featureMultiLaborColumns) => {
        this.featureMultipleLaborColumns = featureMultiLaborColumns;
      });

    this.featureFlagsApi
      .getFeatureFlagStatus(FeatureFlags.TruEst_DEV_MigrateLegacyItems)
      .pipe(takeUntilDestroyed())
      .subscribe((featureMigrateLegacyItems) => {
        this.featureMigrateLegacyItems = featureMigrateLegacyItems;
      });
  }

  resolveNewItem(): Observable<ResolvedListItem | null> {
    var item = {
      description: undefined,
      itemProps: {
        catalogNumber: '',
        material: '',
        manufacturer: '',
        itemType: '',
        size: '',
        unitPrice: 0.0,
        discountMultiplier: 1.0,
        netPrice: 0.0,
        priceQuantity: 1,
        laborHours: 0.0,
        laborQuantity: 1,
        measureType: 'count',
      },
    };

    //If the multiple labor FF is enabled set the labor2 and labor3 to 0.0
    //TODO HON-27772 - TruEst_DEV_MultipleLaborColumns - After the FF is removed move the labors declarations above
    if (this.featureMultipleLaborColumns) {
      item.itemProps['labor2Hours'] = 0.0;
      item.itemProps['labor3Hours'] = 0.0;
      item.itemProps['necaNormal'] = 0.0;
      item.itemProps['necaDifficult'] = 0.0;
      item.itemProps['necaVeryDifficult'] = 0.0;
    }

    return of(item);
  }
}
