import { Injectable } from "@angular/core";
import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { ContactsFacade } from "./+state/contacts.facade";
import { Actions, ofType } from "@ngrx/effects";
import { ContactsActionTypes } from "./+state/contacts.actions";
import { switchMapTo, filter, take, switchMap, map } from "rxjs/operators";
import { merge, throwError, Observable, of } from "rxjs";

@Injectable()
export class ContactsResolverService implements Resolve<boolean> {

  constructor(private contactsFacade: ContactsFacade, private actions$: Actions) { }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {

    this.contactsFacade.loadedContactsStatus$
      .pipe(filter(loaded => !loaded)).subscribe(() =>  this.contactsFacade.loadContacts());

    const successAlreadyLoaded$ = this.contactsFacade.loadedContactsStatus$.pipe(
      filter(loaded => loaded)
    );

    const successLoad$ = this.actions$.pipe(
      ofType(ContactsActionTypes.LoadContactsSuccess),
      switchMapTo(this.contactsFacade.loadedContactsStatus$),
      filter(loaded => loaded === true)
    );

    const error$ = this.actions$.pipe(
      ofType(ContactsActionTypes.LoadContactsFailure),
      switchMap((error) => throwError(error))
    );

    return merge(successLoad$, successAlreadyLoaded$, error$).pipe(take(1));
  }
}
