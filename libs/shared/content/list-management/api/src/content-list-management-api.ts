import { Observable } from 'rxjs';
import { ContentList, ContentListItem } from '@hcworkspace/shared/content/list-management/model';
import { Signal } from '@angular/core';
/**
 * `ContentListManagement Api` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class ContentListManagementApi {
  abstract selectedList$: Observable<ContentList>;
  abstract lists$: Observable<ContentList[]>;
  abstract listsLoaded: Signal<boolean>;
  abstract loadListItems(listId: string, sourceFilters?: string[], orderBy?: string): Observable<ContentListItem[]>;
  abstract showOrderedContent(): void;
}
