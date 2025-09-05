import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { ContactsService } from '../contacts.service';
import * as ContactsActions from './contacts.actions';
import { switchMap, map, catchError, tap, exhaustMap, withLatestFrom } from 'rxjs/operators';
import { Router } from '@angular/router';
import { ContactsFacade } from './contacts.facade';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';

@Injectable()
export class ContactsEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private contactsService: ContactsService,
    private contactsFacade: ContactsFacade,
    private toastService: ToastService,
    private translocoService: TranslocoService
  ) {}

  loadContacts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContactsActions.ContactsActionTypes.LoadContacts),
      withLatestFrom(this.contactsFacade.loadedContactsStatus$, this.contactsFacade.contacts$),
      switchMap(([_, loadedContactsStatus, contacts]) =>
        loadedContactsStatus
          ? of(ContactsActions.loadContactsSuccess({ payload: contacts }))
          : this.contactsService.getContacts().pipe(
              map((contacts: Contact[]) => ContactsActions.loadContactsSuccess({ payload: contacts })),
              catchError(() => {
                this.toastService.error(this.translocoService.translate('contacts.failedLoadContacts'));
                return of(ContactsActions.loadContactsFailure());
              })
            )
      )
    )
  );

  saveContact$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContactsActions.saveContact),
      exhaustMap((action) => {
        return this.contactsService.saveContact(action.payload).pipe(
          map((savedContact: Contact) => ContactsActions.saveContactSuccess({ payload: savedContact })),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('contacts.failedSaveContact'));
            return of(ContactsActions.saveContactFailure());
          })
        );
      })
    )
  );

  deleteContact$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContactsActions.deleteContact),
      switchMap((action) => {
        return this.contactsService.deleteContact(action.payload).pipe(
          map(() => ContactsActions.deleteContactSuccess({ payload: action.payload })),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('contacts.failedDeleteContact'));
            return of(ContactsActions.deleteContactFailure());
          })
        );
      })
    )
  );

  operationSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ContactsActions.saveContactSuccess, ContactsActions.deleteContactSuccess),
        tap(() => {
          // This covers the case when contact details component is used in popup, so we don't redirect it.
          if (this.router.url.startsWith('/contacts/details')) {
            this.router.navigate(['/contacts']);
          }
        })
      ),
    { dispatch: false }
  );
}
