import { CloseoutFacade, CloseoutActionTypes } from '@hcworkspace/hcui/closeout/data-access';
import { Injectable } from '@angular/core';
import { Resolve} from '@angular/router';
import { take, switchMapTo, filter, switchMap } from 'rxjs/operators';
import { Actions, ofType } from "@ngrx/effects";
import { throwError, merge } from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class BreakdownResolverService  implements Resolve<any>  {

  constructor(private closeoutFacade: CloseoutFacade, private actions$: Actions) { }

  resolve() {

    //devnote: our resolver here is holding off the rendering of the closeout component until this is loaded

    //note loaded$ will always have a value so need to verify it is true first
    //requires setting loaded to false before checking if it's true because it could be true
    //to start with and load did not actually occur
    this.closeoutFacade.loadBreakdown();

    const success$ = this.actions$.pipe(
      ofType(CloseoutActionTypes.BreakdownLoaded),
      switchMapTo(this.closeoutFacade.loadedBreakdown$),
      filter(loaded => loaded === true),
    );

    const error$ = this.actions$.pipe(ofType(CloseoutActionTypes.BreakdownLoadError), switchMap((error) => throwError(error)));
    return merge(success$, error$).pipe(take(1));
  }
}

