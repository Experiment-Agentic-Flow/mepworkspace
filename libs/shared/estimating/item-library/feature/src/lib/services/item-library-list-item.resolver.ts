import { Injectable } from '@angular/core';
import { ContentListItemResolver, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { FEATURE_SCOPE_IDENTIFIER } from '../../feature-scope';
import { Observable, of, take } from 'rxjs';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { flags } from '@hcworkspace/shared/estimating/item-library/flags';

@Injectable()
export class ItemLibraryListItemResolver implements ContentListItemResolver {
  scope = FEATURE_SCOPE_IDENTIFIER;
  private featureMultipleLaborColumns: boolean = false;

  constructor(private licenseApi: LicenseApi) {
    this.licenseApi.getFeatureFlagStatus(flags.TruEst_DEV_MultipleLaborColumns).pipe(take(1))
      .subscribe((featureMultiLaborColumns) => {
        this.featureMultipleLaborColumns = featureMultiLaborColumns
      });
  }

  resolveNewItem(): Observable<ResolvedListItem | null> {
    var item;
    //If the FF is enabled set the labor2 and labor3 to 0.0
    if (this.featureMultipleLaborColumns) {
      item = {
        description: undefined,
        itemProps: {
          catalogNumber: '',
          material: '',
          manufacturer: '',
          itemType: '',
          size: '',
          unitPrice: 0.0,
          priceQuantity: 1,
          laborHours: 0.0,
          labor2Hours: 0.0,
          labor3Hours: 0.0,
          laborQuantity: 1,
          measureType: 'count',
        }
      };
    } else {
      item = {
        description: undefined,
        itemProps: {
          catalogNumber: '',
          material: '',
          manufacturer: '',
          itemType: '',
          size: '',
          unitPrice: 0.0,
          priceQuantity: 1,
          laborHours: 0.0,
          laborQuantity: 1,
          measureType: 'count',
        },
      };
    }

    return of(item);
  }
}
