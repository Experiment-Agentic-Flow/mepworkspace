import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ContentListManagementPartialState } from './content-list-management.reducer';
import * as ContentListManagementActions from './content-list-management.actions';
import { contentListManagementQuery } from './content-list-management.selectors';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { Actions, ofType } from '@ngrx/effects';

@Injectable()
export class ContentListTreeFacade {
  constructor(private actions$: Actions, private store: Store<ContentListManagementPartialState>) {}
  listAddedSuccess$ = this.actions$.pipe(ofType(ContentListManagementActions.listAddedSuccess));
  listDeletedSuccess$ = this.actions$.pipe(ofType(ContentListManagementActions.listDeletedSuccess));
  listDeletedFailure$ = this.actions$.pipe(ofType(ContentListManagementActions.listDeletedFailure));
  listMovedSuccess$ = this.actions$.pipe(ofType(ContentListManagementActions.listMovedSuccess));
  listMovedFailure$ = this.actions$.pipe(ofType(ContentListManagementActions.listMovedFailure));
  listMovedDuplicateNameFailure$ = this.actions$.pipe(
    ofType(ContentListManagementActions.listMovedDuplicateNameFailure)
  );
  listRenamedSuccess$ = this.actions$.pipe(ofType(ContentListManagementActions.listRenamedSuccess));
  listRenamedFailure$ = this.actions$.pipe(ofType(ContentListManagementActions.listRenamedFailure));

  lists$ = this.store.select(contentListManagementQuery.getLists);
  selectedList$ = this.store.select(contentListManagementQuery.getSelectedList);
  listsLoaded$ = this.store.select(contentListManagementQuery.getListsLoadedStatus);
  categories$ = this.store.select(contentListManagementQuery.getCategories);
  isSpinnerVisible$ = this.store.select(contentListManagementQuery.getIsSpinnerVisible);

  categoriesUpdated(categories: string[]) {
    this.store.dispatch(ContentListManagementActions.categoriesUpdated({ categories: categories }));
  }

  listSelected(selectedList: ContentList) {
    this.store.dispatch(
      ContentListManagementActions.listSelected({
        selectedList: selectedList,
      })
    );
  }

  listsLoaded(categories: string[], parentId: string) {
    this.store.dispatch(
      ContentListManagementActions.listsLoaded({
        categories: categories,
        parentId: parentId,
      })
    );
  }

  listAdded(categories: string[], list: ContentList) {
    this.store.dispatch(
      ContentListManagementActions.listAdded({
        categories: categories,
        list: list,
      })
    );
  }

  listDeleted(listId: string) {
    this.store.dispatch(
      ContentListManagementActions.listDeleted({
        listId: listId,
      })
    );
  }

  listMoved(sourceListId: string, destinationListId?: string) {
    this.store.dispatch(
      ContentListManagementActions.listMoved({
        sourceListId: sourceListId,
        destinationListId: destinationListId,
      })
    );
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
