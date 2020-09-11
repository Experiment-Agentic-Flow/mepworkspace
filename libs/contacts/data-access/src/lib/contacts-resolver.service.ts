import { Injectable, OnDestroy } from "@angular/core";
import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { ContactsFacade } from "./+state/contacts.facade";
import { Actions, ofType } from "@ngrx/effects";
import { ContactsActionTypes } from "./+state/contacts.actions";
import { filter, take, switchMap } from "rxjs/operators";
import { merge, throwError, Observable } from "rxjs";

@Injectable()
export class ContactsResolverService implements Resolve<boolean>, OnDestroy {

  alive = true;

  constructor(private contactsFacade: ContactsFacade, private actions$: Actions) { }

  ngOnDestroy(): void {
    this.alive = false;
  }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {

    const success$ = this.contactsFacade.loadedContactsStatus$.pipe(
      filter(loaded => loaded),
    );

    const error$ = this.actions$.pipe(
      ofType(ContactsActionTypes.LoadContactsFailure),
      switchMap((error) => throwError(error))
    );

    return merge(success$, error$).pipe(take(1));
  }
}
