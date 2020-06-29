import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { Contact } from '../models/contact';
import { ContactsService } from '../contacts.service';
import * as ContactsActions from './contacts.actions';
import { switchMap, map, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Injectable()
export class ContactsEffects {
  constructor(
    private actions$: Actions,
    private contactsService: ContactsService
  ) {}

  loadContacts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContactsActions.ContactsActionTypes.LoadContacts),
      switchMap(action =>
        this.contactsService.getContacts().pipe(
          map((contacts: Contact[]) => ContactsActions.loadContactsSuccess({payload: contacts})),
          catchError(error => of(ContactsActions.loadContactsFailure({payload: error})))
        ))
    ));
}
