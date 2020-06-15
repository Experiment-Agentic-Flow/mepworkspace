import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { CloseoutFacade, CloseoutActionTypes } from '@hcworkspace/hcui/closeout/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { switchMapTo, filter, switchMap, take } from 'rxjs/operators';
import { throwError, merge } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LaborResolverService implements Resolve<any>  {

  constructor(private closeoutFacade: CloseoutFacade, private actions$: Actions) { }

  resolve() {

    //devnote: our resolver here is holding off the rendering of the labor component until this is loaded
    this.closeoutFacade.loadTotalLabor();
    

    const success$ = this.actions$.pipe(
      ofType(CloseoutActionTypes.TotalLaborLoaded),
      switchMapTo(this.closeoutFacade.loadedLabor$),
      filter(loaded => loaded === true),
    );

    const error$ = this.actions$.pipe(ofType(CloseoutActionTypes.LaborLoadError), switchMap((error) => throwError(error)));
    return merge(success$, error$).pipe(take(1));
  }
}
