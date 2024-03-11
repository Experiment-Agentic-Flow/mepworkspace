import { Observable } from 'rxjs';
import { ResolvedListItem } from './resolved-list-item.model';
import { InjectionToken } from '@angular/core';

export const CONTENT_LIST_ITEM_RESOLVER = new InjectionToken<ContentListItemResolver>('CONTENT_LIST_ITEM_RESOLVER');

export interface ContentListItemResolver {
    /** Feature level identifier. This scope value should match that configured as part of the feature options */
    scope: string;
    
    resolveSearchItem?: (itemProvider: string, itemId: string) => Observable<ResolvedListItem | null>;

    resolveNewItem?: () => Observable<ResolvedListItem | null>;
}
