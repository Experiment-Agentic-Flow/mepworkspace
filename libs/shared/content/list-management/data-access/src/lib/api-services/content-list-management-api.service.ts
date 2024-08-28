import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ContentListManagementApi } from '@hcworkspace/shared/content/list-management/api';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { ContentListFacade } from '../+state/list/content-list.facade';

/**
 * `ContentListManagementApiService`
 * Implements the ContentListManagementApi interface that provides access to selectedList
 *
 * IMPORTANT: This class is responsible for satisfying the ContentListManagementApi. It is not intended to be used directly.
 * Consumers should instead inject the ContentListManagementApi abstract type
 */
@Injectable({ providedIn: 'root' })
export class ContentListManagementApiService implements ContentListManagementApi {

  selectedList$: Observable<ContentList>;
  lists$: Observable<ContentList[]>;

  constructor(private contentListFacade: ContentListFacade) {
    this.selectedList$ = this.contentListFacade.selectedList$;
    this.lists$ = this.contentListFacade.lists$;
  }
}