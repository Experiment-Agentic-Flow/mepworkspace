import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { CloseoutFacade, CloseoutActionTypes } from '@hcworkspace/persist';
import { Actions, ofType } from '@ngrx/effects';
import { switchMapTo, filter, switchMap, take } from 'rxjs/operators';
import { throwError, merge } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FinalpricingResolverService implements Resolve<any>  {

  constructor(private closeoutFacde: CloseoutFacade, private actions$: Actions) { }

  resolve() {

    //devnote: our resolver here is holding off the rendering of the general expense component until this is loaded

    //note loaded$ will always have a value so need to verify it is true first
    //requires setting loaded to false before checking if it's true because it could be true
    //to start with and load did not actually occur
    this.closeoutFacde.loadFinalPricing();
    //this simple return wasn't quite cutting it..didnt' guarantee loaded = true, race condition possible where it's not
    //really loaded
    // return this.closeoutFacde.loadedGeneralExpense$.pipe(take(1)); 


    const success$ = this.actions$.pipe(
      ofType(CloseoutActionTypes.FinalPricingLoaded),
      switchMapTo(this.closeoutFacde.loadedFinalPricing$),
      filter(loaded => loaded === true),
    );

    const error$ = this.actions$.pipe(ofType(CloseoutActionTypes.FinalPricingLoadError), switchMap((error) => throwError(error)));
    return merge(success$, error$).pipe(take(1));
  }
}
