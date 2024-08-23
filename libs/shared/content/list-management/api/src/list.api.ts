import { Observable } from 'rxjs';

import { ContentList } from '@hcworkspace/shared/content/list-management/model';
/**
 * `List Api` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class ListApi {
  abstract selectedList$: Observable<ContentList>;
  abstract lists$: Observable<ContentList[]>;
  //abstract selectList(selectedList: ContentList): void;
}