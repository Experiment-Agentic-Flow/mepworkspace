import { Observable } from 'rxjs';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
/**
 * `ContentListManagement Api` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class ContentListManagementApi {
  abstract selectedList$: Observable<ContentList>;
  abstract lists$: Observable<ContentList[]>;
  abstract showOrderedContent(): void;
  abstract listAdded(categories: string[], list: ContentList): void;
}
