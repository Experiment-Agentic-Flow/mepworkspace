import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { Contact } from '../models/contact';
import { ContactsService } from '../contacts.service';
import * as ContactsActions from './contacts.actions';
import { switchMap, map, catchError, tap, exhaustMap, withLatestFrom, filter } from 'rxjs/operators';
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
      switchMap(([_,loadedContactsStatus,contacts]) =>{
          console.log(loadedContactsStatus,contacts);
        return loadedContactsStatus ?
          of(ContactsActions.loadContactsSuccess({payload:contacts})) :
          this.contactsService.getContacts().pipe(
            map((contacts: Contact[]) => ContactsActions.loadContactsSuccess({ payload: contacts })),
            catchError(() => of(ContactsActions.loadContactsFailure()))
          )
          })));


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

  operationSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContactsActions.createContactSuccess),
      tap(() => this.router.navigate(['/contacts']))
    ), { dispatch: false });
}
