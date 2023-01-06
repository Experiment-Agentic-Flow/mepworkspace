import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as TakeoffQuery from './shared-takeoff.selectors';
import * as TakeoffActions from './shared-takeoff.actions';

@Injectable({ providedIn: 'any' })
export class TakeoffPanelFacade {
  readonly isTakeoffPanelOpen$: Observable<boolean>;

  constructor(private store: Store<any>) {
    this.isTakeoffPanelOpen$ = this.store.select(TakeoffQuery.getIsTakeoffPanelOpen);
  }

  takeoffPanelClosed() {
    this.store.dispatch(TakeoffActions.takeoffPanelClosed());
  }
}
