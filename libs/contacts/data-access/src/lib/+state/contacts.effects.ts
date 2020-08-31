import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { Contact } from '../models/contact';
import { ContactsService } from '../contacts.service';
import * as ContactsActions from './contacts.actions';
import { switchMap, map, catchError, tap, exhaustMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { Router } from '@angular/router';

@Injectable()
export class ContactsEffects {
  constructor(
    private actions$: Actions,
    private contactsService: ContactsService,
    private router: Router
  ) { }

  loadContacts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContactsActions.ContactsActionTypes.LoadContacts),
      switchMap(() =>
        this.contactsService.getContacts().pipe(
          map((contacts: Contact[]) => ContactsActions.loadContactsSuccess({ payload: contacts })),
          catchError(() => of(ContactsActions.loadContactsFailure()))
        ))
    ));

  createContact$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContactsActions.createContact),
      exhaustMap((action) => {
        return this.contactsService.createContact(action.payload).pipe(
          map((createdContact: Contact) => ContactsActions.createContactSuccess({ payload: createdContact })),
          catchError(() => of(ContactsActions.createContactFailure()))
        )
      })
    ));

    deleteContact$ = createEffect(() =>
      this.actions$.pipe(
        ofType(ContactsActions.deleteContact),
        switchMap((action) => {
          return this.contactsService.deleteContact(action.payload).pipe(
            map(() => ContactsActions.deleteContactSuccess({ payload: action.payload })),
            catchError(() => of(ContactsActions.deleteContactFailure()))
          )
        })
      ));

  operationSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContactsActions.createContactSuccess, ContactsActions.deleteContactSuccess),
      tap(() => this.router.navigate(['/contacts']))
    ), { dispatch: false });
}
