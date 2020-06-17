import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { ContactsService, ContactOverview } from '@hcworkspace/contract-management/contacts/data-access';
import * as contactsActions from './contacts.actions';
import { mergeMap, map, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Injectable()
export class ContactsEffects {
  constructor(
    private actions$: Actions,
    private contactsService: ContactsService
  ) {}

  loadContactsOverviews$ = createEffect(() =>
    this.actions$.pipe(
      ofType(contactsActions.ContactsActionTypes.LoadContactsOverviews),
      mergeMap(action =>
        this.contactsService.getContactsOverviews().pipe(
          map((contactsOverviews: ContactOverview[]) => contactsActions.loadContactsOverviewsSuccess({payload: contactsOverviews})),
          catchError(error => of(contactsActions.loadContactsOverviewFailure({payload: error})))
        ))
    ));
}
