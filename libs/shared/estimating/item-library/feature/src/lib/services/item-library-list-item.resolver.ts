import { Injectable } from '@angular/core';
import { ContentListItemResolver, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { FEATURE_SCOPE_IDENTIFIER } from '../../feature-scope';
import { Observable, of } from 'rxjs';
import { Guid } from 'guid-typescript';

@Injectable()
export class ItemLibraryListItemResolver implements ContentListItemResolver {
  scope = FEATURE_SCOPE_IDENTIFIER;

  constructor() {}

  resolveNewItem(): Observable<ResolvedListItem | null> {
    var item = {
      description: undefined,
      itemProps: { price: 0.00, priceQuantity: 1, laborHours: 0.000, laborQuantity: 1, measureType: 'count' },
      source: 'ItemLibrary',
      sourceIdentifier: Guid.create().toString(),
    }
    return of(item);
  }
}
