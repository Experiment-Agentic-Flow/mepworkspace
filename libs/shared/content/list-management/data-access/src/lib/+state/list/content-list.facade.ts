import { Injectable } from '@angular/core';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import * as ContentListSelectors from './content-list.selectors';
import * as ContentListManagementActions from './content-list.actions';
import * as ContentListAction from './content-list.actions';

@Injectable({providedIn: 'root'})
export class ContentListFacade {
  selectedList$ = this.store.select(ContentListSelectors.getSelectedList);
  listsLoaded$ = this.store.select(ContentListSelectors.getListsLoadedStatus);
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
  lists$ = this.store.select(ContentListSelectors.getLists);
  expandedListIds$ = this.store.select(ContentListSelectors.getExpandedListIds);
  categories$ = this.store.select(ContentListSelectors.getCategories);
  isSpinnerVisible$ = this.store.select(ContentListSelectors.getIsSpinnerVisible);
  isListNotUnique$ = this.actions$.pipe(
    ofType(ContentListAction.listAddedDuplicateNameFailure, ContentListAction.listRenamedDuplicateNameFailure)
  );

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

  constructor(private actions$: Actions, private store: Store) {}
}
