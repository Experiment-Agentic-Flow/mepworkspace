import { Injectable } from '@angular/core';
import { HvacTakeoffDetail } from '@hcworkspace/hcui/takeoff/hvac-takeoff/model';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable, of } from 'rxjs';
import { filter } from 'rxjs/operators';
import * as HvacAction from './hvac-takeoff.actions';
import * as HvacQuery from './hvac-takeoff.selectors';

@Injectable({ providedIn: 'any' })
export class HvacTakeoffFacade {
  readonly hvacTakeoff$: Observable<HvacTakeoffDetail>;
  readonly isTakeoffLoaded$: Observable<boolean>;
  
  constructor(private store: Store, private actions$: Actions) {
    this.hvacTakeoff$ = this.store.select(HvacQuery.getHvacTakeoff).pipe(filter(hvacTakeoff => !!hvacTakeoff));
    this.isTakeoffLoaded$ = this.store.select(HvacQuery.getIsTakeoffLoaded);
  }

  takeoffDetailsLoaded(hvacTakeoff: HvacTakeoffDetail) {
    this.store.dispatch(HvacAction.takeoffDetailsLoaded({ details: hvacTakeoff }));
  }

  takeoffUpdated(hvacTakeoff: HvacTakeoffDetail) {
    this.store.dispatch(HvacAction.takeoffDetailsUpdated({ hvacTakeoff }));
  }

  takeoffComitted() {
    this.store.dispatch(HvacAction.takeoffCommitted());
  }

  takeoffPanelClosed() {
    this.store.dispatch(HvacAction.takeoffPanelClosed());
  }

  takeoffCountChanged(count: number) {
    this.store.dispatch(HvacAction.takeoffCountChanged({ newValue: count }));
  }

  takeoffLengthChanged(length: number) {
    this.store.dispatch(HvacAction.takeoffLengthChanged({ newValue: length }));
  }
}
