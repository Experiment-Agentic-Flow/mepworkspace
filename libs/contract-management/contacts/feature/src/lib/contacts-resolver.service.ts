import { Injectable } from "@angular/core";
import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { ContactsFacade } from "./+state/contacts.facade";
import { Actions, ofType } from "@ngrx/effects";
import { ContactsActionTypes } from "./+state/contacts.actions";
import { switchMapTo, filter, take, switchMap } from "rxjs/operators";
import { merge, throwError } from "rxjs";

@Injectable()
export class ContactsResolverService implements Resolve<boolean> {

  constructor(private contactsFacade: ContactsFacade, private actions$: Actions) { }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | import("rxjs").Observable<boolean> | Promise<boolean> {
    this.contactsFacade.loadContactsOverviews();

    const success$ = this.actions$.pipe(
      ofType(ContactsActionTypes.LoadContactsOverviewsSuccess),
      switchMapTo(this.contactsFacade.loadedContactsOverviewsStatus$),
      filter(loaded => loaded === true)
    );

    const error$ = this.actions$.pipe(
      ofType(ContactsActionTypes.LoadContactsOverviewsFailure),
      switchMap((error) => throwError(error))
    );

    return merge(success$, error$).pipe(take(1));
  }
}
