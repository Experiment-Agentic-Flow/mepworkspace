import { Injectable } from '@angular/core';
import { TakeoffLabor } from '@hcworkspace/hcui/takeoff/core/model';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as TakeoffLaborQuery from './takeoff-labor.selectors';
import * as TakeoffLaborAction from './takeoff-labor.actions';

/**
 * Ngrx facade for the TakeoffLaborComponent
 * @remarks For use by the component only
 */
@Injectable()
export class TakeoffLaborFacade {
  readonly takeoffLabor$: Observable<TakeoffLabor>;

  constructor(private store: Store<any>) {
    this.takeoffLabor$ = this.store.select(TakeoffLaborQuery.getTakeoffLabor);
  }

  laborHoursUpdated(labor: number) {
    this.store.dispatch(TakeoffLaborAction.laborHoursUpdated({ labor }));
  }

  laborQuantityUpdated(laborUnit: number) {
    this.store.dispatch(TakeoffLaborAction.laborQuantityUpdated({ laborUnit }));
  }

  laborHoursCleared() {
    this.store.dispatch(TakeoffLaborAction.laborHoursCleared());
  }

  laborQuantityCleared() {
    this.store.dispatch(TakeoffLaborAction.laborQuantityCleared());
  }
}
