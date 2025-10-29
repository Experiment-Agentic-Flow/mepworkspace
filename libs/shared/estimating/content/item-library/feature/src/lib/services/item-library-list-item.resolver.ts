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
        discountMultiplier: 1.0,
        netPrice: 0.0,
        priceQuantity: 1,
        laborHours: 0.0,
        laborQuantity: 1,
        measureType: 'count',
        labor2Hours: 0.0,
        labor3Hours: 0.0,
        necaNormal: 0.0,
        necaDifficult: 0.0,
        necaVeryDifficult: 0.0,
      },
    };

    return of(item);
  }
}
