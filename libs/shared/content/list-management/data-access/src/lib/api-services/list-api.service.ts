import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ListApi } from '@hcworkspace/shared/content/list-management/api'
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { ContentListFacade } from '../+state/list/content-list.facade';

/**
 * `ListApiService`
 * Implements the ListApi interface that provides access to selectedList
 *
 * IMPORTANT: This class is responsible for satisfying the ListApi. It is not intended to be used directly.
 * Consumers should instead inject the ListApi abstract type
 */
@Injectable({ providedIn: 'root' })
export class ListApiService implements ListApi {

  selectedList$: Observable<ContentList>;
  lists$: Observable<ContentList[]>;

  constructor(private contentListFacade: ContentListFacade) {
    this.selectedList$ = this.contentListFacade.selectedList$;
    this.lists$ = this.contentListFacade.lists$;
  }

  // selectList(selectedList: ContentList): void {
  //   this.contentListFacade.listSelected(selectedList);
  // }
}