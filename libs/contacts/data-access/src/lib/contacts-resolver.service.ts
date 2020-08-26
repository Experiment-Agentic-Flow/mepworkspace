import { Injectable } from "@angular/core";
import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { ContactsFacade } from "./+state/contacts.facade";
import { Actions, ofType } from "@ngrx/effects";
import { ContactsActionTypes } from "./+state/contacts.actions";
import { switchMapTo, filter, take, switchMap } from "rxjs/operators";
import { merge, throwError, Observable, of } from "rxjs";

@Injectable()
export class ContactsResolverService implements Resolve<boolean> {

  constructor(private contactsFacade: ContactsFacade, private actions$: Actions) { }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
    
    let contactsLoaded = false;
    this.contactsFacade.loadedContactsStatus$.subscribe(data => contactsLoaded = data);
    if(contactsLoaded){
      return of(true);
    }

    this.contactsFacade.loadContacts();

    const success$ = this.actions$.pipe(
      ofType(ContactsActionTypes.LoadContactsSuccess),
      switchMapTo(this.contactsFacade.loadedContactsStatus$),
      filter(loaded => loaded === true)
    );

    const error$ = this.actions$.pipe(
      ofType(ContactsActionTypes.LoadContactsFailure),
      switchMap((error) => throwError(error))
    );

    return merge(success$, error$).pipe(take(1));
  }
}
