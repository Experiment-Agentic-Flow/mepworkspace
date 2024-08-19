import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ListApi } from '@hcworkspace/shared/content/list-management/api'
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { ContentListFacade } from '../+state/list/content-list.facade';

/**
 * `AssembliesApiService`
 * Implements the AssembliesApi interface that provides access to Assemblies related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the AssembliesApi. It is not intended to be used directly.
 * Consumers should instead inject the AssembliesApi abstract type
 */
@Injectable({ providedIn: 'root' })
export class ListApiService implements ListApi {

  selectedList$: Observable<ContentList>;

  constructor(private contentListFacade: ContentListFacade) {
    this.selectedList$ = this.contentListFacade.selectedList$;
  }

  selectList(selectedList: ContentList): void {
    this.contentListFacade.listSelected(selectedList);
  }
}