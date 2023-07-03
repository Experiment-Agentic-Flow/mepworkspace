import { Injectable } from '@angular/core';
import { TakeoffLabor } from '@hcworkspace/hcui/takeoff/shared/model';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as TakeoffLaborQuery from './takeoff-labor.selectors';
import * as TakeoffLaborActions from './takeoff-labor.actions';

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

  updateLabor(labor: number) {
    this.store.dispatch(TakeoffLaborActions.updateLabor({ labor }));
  }

  updateLaborUnit(laborUnit: number) {
    this.store.dispatch(TakeoffLaborActions.updateLaborUnit({ laborUnit }));
  }

  laborCleared(labor: number) {
    this.store.dispatch(TakeoffLaborActions.laborCleared({ labor }));
  }

  laborUnitCleared(laborUnit: number) {
    this.store.dispatch(TakeoffLaborActions.laborUnitCleared({ laborUnit }));
  }
}
