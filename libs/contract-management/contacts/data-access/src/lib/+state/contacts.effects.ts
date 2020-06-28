import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { ContactDetails } from '../models/contact-details';
import { ContactsService } from '../contacts.service';
import * as contactsActions from './contacts.actions';
import { switchMap, map, catchError } from 'rxjs/operators';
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
      switchMap(action =>
        this.contactsService.getContactsOverviews().pipe(
          map((contactsOverviews: ContactDetails[]) => contactsActions.loadContactsOverviewsSuccess({payload: contactsOverviews})),
          catchError(error => of(contactsActions.loadContactsOverviewFailure({payload: error})))
        ))
    ));
}
