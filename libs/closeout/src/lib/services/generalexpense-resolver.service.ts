import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { CloseoutFacade, CloseoutActionTypes } from '@hcworkspace/hcui/closeout/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { switchMapTo, filter, switchMap, take } from 'rxjs/operators';
import { throwError, merge } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class GeneralExpenseResolverService  implements Resolve<any>  {

  constructor(private closeoutFacde: CloseoutFacade, private actions$: Actions) { }

  resolve() {

    //devnote: our resolver here is holding off the rendering of the general expense component until this is loaded

    //note loaded$ will always have a value so need to verify it is true first
    //requires setting loaded to false before checking if it's true because it could be true
    //to start with and load did not actually occur
    this.closeoutFacde.loadGeneralExpense();
    //this simple return wasn't quite cutting it..didnt' guarantee loaded = true, race condition possible where it's not
    //really loaded
    // return this.closeoutFacde.loadedGeneralExpense$.pipe(take(1)); 


    const success$ = this.actions$.pipe(
      ofType(CloseoutActionTypes.GeneralExpenseLoaded),
      switchMapTo(this.closeoutFacde.loadedGeneralExpense$),
      filter(loaded => loaded === true),
    );

    const error$ = this.actions$.pipe(ofType(CloseoutActionTypes.GeneralExpenseLoadError), switchMap((error) => throwError(error)));
    return merge(success$, error$).pipe(take(1));
  }
}

