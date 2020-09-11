import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { Contact } from '../models/contact';
import { ContactsService } from '../contacts.service';
import * as ContactsActions from './contacts.actions';
import { switchMap, map, catchError, tap, exhaustMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs/observable/of';
import { Router } from '@angular/router';
import { ContactsFacade } from './contacts.facade';

@Injectable()
export class ContactsEffects {
  constructor(
    private actions$: Actions,
    private contactsService: ContactsService,
    private router: Router,
    private contactsFacade: ContactsFacade
  ) { }

  loadContacts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContactsActions.ContactsActionTypes.LoadContacts),
      withLatestFrom(
        this.contactsFacade.loadedContactsStatus$,
        this.contactsFacade.contacts$
      ),
      switchMap(([_,loadedContactsStatus,contacts]) => loadedContactsStatus ?
          of(ContactsActions.loadContactsSuccess({payload:contacts})) :
          this.contactsService.getContacts().pipe(
            map((contacts: Contact[]) => ContactsActions.loadContactsSuccess({ payload: contacts })),
            catchError(() => of(ContactsActions.loadContactsFailure()))
          )
      )));


  saveContact$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContactsActions.saveContact),
      exhaustMap((action) => {
        return this.contactsService.saveContact(action.payload).pipe(
          map((savedContact: Contact) => ContactsActions.saveContactSuccess({ payload: savedContact })),
          catchError(() => of(ContactsActions.saveContactFailure()))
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
      ofType(ContactsActions.saveContactSuccess, ContactsActions.deleteContactSuccess),
      tap(() => this.router.navigate(['/contacts']))
    ), { dispatch: false });
}
