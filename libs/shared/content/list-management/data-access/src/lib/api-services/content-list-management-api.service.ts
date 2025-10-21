import { Injectable, Signal } from '@angular/core';
import { Observable } from 'rxjs';
import { ContentListManagementApi } from '@hcworkspace/shared/content/list-management/api';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { ContentListFacade } from '../+state/list/content-list.facade';
import { ContextFacade } from '../+state/context/context.facade';
import { toObservable } from '@angular/core/rxjs-interop';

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
  listsLoaded: Signal<boolean>;

  constructor(private contentListFacade: ContentListFacade, private contextFacade : ContextFacade) {
    this.selectedList$ = toObservable(this.contentListFacade.selectedList);
    this.lists$ = toObservable(this.contentListFacade.lists);
    this.listsLoaded = this.contentListFacade.listsLoaded;
  }

  public showOrderedContent(): void {
      this.contextFacade.showOrderedContent();
  }

  public loadLists(categories: string[], entityId?: string): void {
    this.contentListFacade.loadLists(categories, entityId);
  }
}
