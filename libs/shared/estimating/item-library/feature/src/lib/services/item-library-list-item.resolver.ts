import { Injectable } from '@angular/core';
import { ContentListItemResolver, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { FEATURE_SCOPE_IDENTIFIER } from '../../feature-scope';
import { Observable, of } from 'rxjs';

@Injectable()
export class ItemLibraryListItemResolver implements ContentListItemResolver {
  scope = FEATURE_SCOPE_IDENTIFIER;

  constructor() {}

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
        priceQuantity: 1,
        laborHours: 0.0,
        //TODOMMAR : move under TruEst_DEV_MultipleLaborColumns feature flag 
        labor2Hours: 0.0,
        labor3Hours: 0.0,
        laborQuantity: 1,
        measureType: 'count',
      },
    };
    return of(item);
  }
}
