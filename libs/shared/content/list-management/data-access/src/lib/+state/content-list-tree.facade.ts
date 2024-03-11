import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ContentListManagementPartialState } from './content-list-management.reducer';
import * as ContentListManagementActions from './content-list-management.actions';
import { ContentListQuery } from './content-list-management.selectors';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { Actions, ofType } from '@ngrx/effects';

@Injectable()
export class ContentListTreeFacade {
  constructor(private actions$: Actions, private store: Store<ContentListManagementPartialState>) {}
  listAddedSuccess$ = this.actions$.pipe(ofType(ContentListManagementActions.listAddedSuccess)); 
  listAddedFailure$ = this.actions$.pipe(ofType(ContentListManagementActions.listAddedFailure));
  listDeletedSuccess$ = this.actions$.pipe(ofType(ContentListManagementActions.listDeletedSuccess));
  listDeletedFailure$ = this.actions$.pipe(ofType(ContentListManagementActions.listDeletedFailure));
  listMovedSuccess$ = this.actions$.pipe(ofType(ContentListManagementActions.listMovedSuccess));
  listMovedFailure$ = this.actions$.pipe(ofType(ContentListManagementActions.listMovedFailure));
  listMovedDuplicateNameFailure$ = this.actions$.pipe(
    ofType(ContentListManagementActions.listMovedDuplicateNameFailure)
  );
  listRenamedSuccess$ = this.actions$.pipe(ofType(ContentListManagementActions.listRenamedSuccess));
  listRenamedFailure$ = this.actions$.pipe(ofType(ContentListManagementActions.listRenamedFailure));

  lists$ = this.store.select(ContentListQuery.getLists);
  selectedList$ = this.store.select(ContentListQuery.getSelectedList);
  expandedListIds$ = this.store.select(ContentListQuery.getExpandedListIds);
  listsLoaded$ = this.store.select(ContentListQuery.getListsLoadedStatus);
  categories$ = this.store.select(ContentListQuery.getCategories);
  isSpinnerVisible$ = this.store.select(ContentListQuery.getIsSpinnerVisible);

  loadLists(categories: string[]) {
    this.store.dispatch(ContentListManagementActions.loadLists({ categories }));
  }

  listSelected(selectedList: ContentList) {
    this.store.dispatch(ContentListManagementActions.listSelected({ selectedList }));
  }

  listCollapsed(listId: string) {
    this.store.dispatch(ContentListManagementActions.listCollapsed({ listId }));
  }

  listExpanded(listId: string) {
    this.store.dispatch(ContentListManagementActions.listExpanded({ listId }));
  }

  listAdded(categories: string[], list: ContentList) {
    this.store.dispatch(ContentListManagementActions.listAdded({ categories, list }));
  }

  listDeleted(listId: string) {
    this.store.dispatch(ContentListManagementActions.listDeleted({ listId }));
  }

  listMoved(sourceListId: string, destinationListId?: string) {
    this.store.dispatch(ContentListManagementActions.listMoved({ sourceListId, destinationListId }));
  }

  listRenamed(listId: string, newName: string) {
    this.store.dispatch(
      ContentListManagementActions.listRenamed({
        listId: listId,
        newDescription: newName,
      })
    );
  }
}
