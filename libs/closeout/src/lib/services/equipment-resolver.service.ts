import { CloseoutFacade, CloseoutActionTypes } from '@hcworkspace/hcui/closeout/data-access';
import { Injectable } from '@angular/core';
import { Resolve} from '@angular/router';
import { take, switchMapTo, filter, switchMap } from 'rxjs/operators';
import { Actions, ofType } from "@ngrx/effects";
import { throwError, merge } from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class EquipmentResolverService implements Resolve<any>  {

  constructor(private closeoutFacade: CloseoutFacade, private actions$: Actions) { }

  resolve() {

    //devnote: our resolver here is holding off the rendering of the equipment component until this is loaded

    //note loaded$ will always have a value so need to verify it is true first
    //requires setting loaded to false before checking if it's true because it could be true
    //to start with and load did not actually occur
    this.closeoutFacade.loadEquipment();
    //this simple return wasn't quite cutting it..didnt' guarantee loaded = true, race condition possible where it's not
    //really loaded
    // return this.closeoutFacde.loadedEquipment$.pipe(take(1)); 


    const success$ = this.actions$.pipe(
      ofType(CloseoutActionTypes.EquipmentLoaded),
      switchMapTo(this.closeoutFacade.loadedEquipment$),
      filter(loaded => loaded === true),
    );

    const error$ = this.actions$.pipe(ofType(CloseoutActionTypes.EquipmentLoadError), switchMap((error) => throwError(error)));
    return merge(success$, error$).pipe(take(1));
  }
}
