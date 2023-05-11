import { Injectable } from "@angular/core";
import { TakeoffLabor } from "@hcworkspace/hcui/takeoff/shared/model";
import { Actions } from "@ngrx/effects";
import { Store } from "@ngrx/store";
import { Observable } from "rxjs";
import * as TakeoffLaborQuery from './takeoff-labor.selectors';

/**
 * Ngrx facade for the TakeoffLaborComponent 
 * @remarks For use by the component only
 */
@Injectable({ providedIn: 'any' })
export class TakeoffLaborFacade {
  readonly takeoffLabor$: Observable<TakeoffLabor>;

  constructor(private actions$: Actions, private store: Store<any>) {
    this.takeoffLabor$ = this.store.select(TakeoffLaborQuery.getTakeoffLabor);
  }
}