import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as TakeoffActions from './shared-takeoff.actions';
import * as TakeoffQuery from './shared-takeoff.selectors';

@Injectable({ providedIn: 'any' })
export class TakeoffPanelFacade {
  readonly isTakeoffPanelOpen$: Observable<boolean>;

  constructor(private store: Store<any>) {
    this.isTakeoffPanelOpen$ = this.store.select(TakeoffQuery.getIsTakeoffPanelOpen);
  }

  takeoffPanelCancelClicked() {
    this.store.dispatch(TakeoffActions.cancelTakeoff());
  }
}
