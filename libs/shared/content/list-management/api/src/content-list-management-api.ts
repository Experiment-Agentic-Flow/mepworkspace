import { Observable } from 'rxjs';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
/**
 * `ContentListManagement Api` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class ContentListManagementApi {
  abstract selectedList$: Observable<ContentList>;
  abstract lists$: Observable<ContentList[]>;
  abstract listsLoaded$: Observable<boolean>;
  abstract showOrderedContent(): void;
}
