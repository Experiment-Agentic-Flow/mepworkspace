import { Injectable } from '@angular/core';
import { ContentList, ListDeletionHandler } from '@hcworkspace/shared/content/list-management/model';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import * as ContentListSelectors from './content-list.selectors';
import * as ContentListActions from './content-list.actions';

@Injectable({ providedIn: 'root' })
export class ContentListFacade {
  selectedList = this.store.selectSignal(ContentListSelectors.getSelectedList);
  listsLoaded = this.store.selectSignal(ContentListSelectors.getListsLoadedStatus);
  listAddedSuccess$ = this.actions$.pipe(ofType(ContentListActions.listAddedSuccess));
  listAddedFailure$ = this.actions$.pipe(ofType(ContentListActions.listAddedFailure));
  listDeletedSuccess$ = this.actions$.pipe(ofType(ContentListActions.listDeletedSuccess));
  listDeletedFailure$ = this.actions$.pipe(ofType(ContentListActions.listDeletedFailure));
  listMovedSuccess$ = this.actions$.pipe(ofType(ContentListActions.listMovedSuccess));
  listMovedFailure$ = this.actions$.pipe(ofType(ContentListActions.listMovedFailure));
  listMovedDuplicateNameFailure$ = this.actions$.pipe(ofType(ContentListActions.listMovedDuplicateNameFailure));
  listRenamedSuccess$ = this.actions$.pipe(ofType(ContentListActions.listRenamedSuccess));
  listRenamedFailure$ = this.actions$.pipe(ofType(ContentListActions.listRenamedFailure));
  lists = this.store.selectSignal(ContentListSelectors.getLists);
  expandedListIds = this.store.selectSignal(ContentListSelectors.getExpandedListIds);
  categories = this.store.selectSignal(ContentListSelectors.getCategories);
  isSpinnerVisible = this.store.selectSignal(ContentListSelectors.getIsSpinnerVisible);
  isListNotUnique$ = this.actions$.pipe(
    ofType(ContentListActions.listAddedDuplicateNameFailure, ContentListActions.listRenamedDuplicateNameFailure)
  );

  loadLists(categories: string[]) {
    this.store.dispatch(ContentListActions.loadLists({ categories }));
  }

  listSelected(selectedList: ContentList) {
    this.store.dispatch(ContentListActions.listSelected({ selectedList }));
  }

  listCollapsed(listId: string) {
    this.store.dispatch(ContentListActions.listCollapsed({ listId }));
  }

  listExpanded(listId: string) {
    this.store.dispatch(ContentListActions.listExpanded({ listId }));
  }

  listAdded(categories: string[], list: ContentList) {
    this.store.dispatch(ContentListActions.listAdded({ categories, list }));
  }

  listDeleted(listId: string, listDeletionHandler?: ListDeletionHandler) {
    this.store.dispatch(ContentListActions.listDeleted({ listId, listDeletionHandler }));
  }

  listMoved(sourceListId: string, lowerBoundId?: string, upperBoundId?: string, destinationListId?: string) {
    this.store.dispatch(
      ContentListActions.listMoved({ sourceListId, lowerBoundId, upperBoundId, destinationListId })
    );
  }

  listRenamed(listId: string, newName: string) {
    this.store.dispatch(
      ContentListActions.listRenamed({
        listId: listId,
        newDescription: newName,
      })
    );
  }

  constructor(
    private actions$: Actions,
    private store: Store
  ) {}
}
