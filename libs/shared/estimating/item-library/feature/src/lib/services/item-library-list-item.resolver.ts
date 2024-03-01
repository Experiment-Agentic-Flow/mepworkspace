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
      description: '',
      itemProps: { price: 0.00, priceQuantity: 1, laborHours: 0.000, laborQuantity: 1, measureType: 'count' },
      source: 'ItemLibrary',
      sourceIdentifier: '', // having to pass an empty identifier. Perhaps create new model for new vs searched
    }
    return of(item);
  }
}
