import { Injectable } from '@angular/core';
import * as ContentListAction from './content-list-management.actions';
import { Observable } from 'rxjs';
import { Actions, ofType } from '@ngrx/effects';

@Injectable()
export class ManageContentListFacade {
  isListNotUnique$: Observable<void>;

  constructor(private actions$: Actions) {
    this.isListNotUnique$ = this.actions$.pipe(
      ofType(ContentListAction.listAddedDuplicateNameFailure, ContentListAction.listRenamedDuplicateNameFailure)
    );
  }
}
