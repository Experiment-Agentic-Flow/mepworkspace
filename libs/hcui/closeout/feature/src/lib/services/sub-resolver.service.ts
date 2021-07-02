import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { CloseoutFacade, CloseoutActionTypes } from '@hcworkspace/hcui/closeout/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { switchMapTo, filter, switchMap, take } from 'rxjs/operators';
import { throwError, merge } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SubResolverService implements Resolve<any>  {

  constructor(private closeoutFacade: CloseoutFacade, private actions$: Actions) { }

  resolve() {

    //devnote: our resolver here is holding off the rendering of the subparentlist component until this is loaded
    this.closeoutFacade.loadSubcontractors();

    const success$ = this.actions$.pipe(
      ofType(CloseoutActionTypes.SubLoaded),
      switchMapTo(this.closeoutFacade.loadedSub$),
      filter(loaded => loaded === true),
    );

    const error$ = this.actions$.pipe(ofType(CloseoutActionTypes.SubLoadError), switchMap((error) => throwError(error)));
    return merge(success$, error$).pipe(take(1));
  }
}

