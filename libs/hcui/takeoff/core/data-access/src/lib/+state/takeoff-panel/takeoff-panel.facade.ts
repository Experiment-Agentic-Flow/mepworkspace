import { Injectable } from '@angular/core';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as TakeoffQuery from '../core-takeoff.selectors';
import * as CoreTakeoffAction from '../core-takeoff.actions';
import * as TakeoffPanelAction from './takeoff-panel.actions';
import * as TakeoffPanelQuery from './takeoff-panel.selectors';

/**
 * Ngrx facade for the TakeoffPanelComponent
 * @remarks For use by the component only
 */
@Injectable()
export class TakeoffPanelFacade {
  isTakeoffPanelBusy$: Observable<boolean>;
  isTakeoffPanelOpen$: Observable<boolean>;
  isTakeoffPanelOpenForEdit$: Observable<boolean>;
  isTakeoffPanelOpenForLinking$: Observable<boolean>;
  isInLinkingMode$: Observable<boolean>;

  commitTakeoff$: Observable<void>;
  cancelTakeoff$: Observable<void>;

  activeTakeoff$: Observable<ActiveTakeoff>;

  constructor(private store: Store<any>, private actions$: Actions) {
    this.isTakeoffPanelBusy$ = this.store.select(TakeoffPanelQuery.getIsTakeoffPanelBusy);
    this.isTakeoffPanelOpen$ = this.store.select(TakeoffPanelQuery.getIsTakeoffPanelOpen);
    this.isTakeoffPanelOpenForEdit$ = this.store.select(TakeoffPanelQuery.getIsTakeoffPanelOpenForEdit);
    this.isTakeoffPanelOpenForLinking$ = this.store.select(TakeoffPanelQuery.getIsTakeoffPanelOpenForLinking);
    this.isInLinkingMode$ = this.store.select(TakeoffPanelQuery.getIsInLinkingMode);
    this.commitTakeoff$ = this.actions$.pipe(ofType(CoreTakeoffAction.commitTakeoff));
    this.cancelTakeoff$ = this.actions$.pipe(ofType(CoreTakeoffAction.cancelTakeoff));
    this.activeTakeoff$ = this.store.select(TakeoffQuery.getTakeoff);
  }

  takeoffPanelCommitted() {
    this.store.dispatch(TakeoffPanelAction.panelCommitted());
  }

  takeoffPanelCancelled() {
    this.store.dispatch(TakeoffPanelAction.panelCancelled());
  }

  takeoffPanelClosed() {
    this.store.dispatch(TakeoffPanelAction.panelClosed());
  }
  
  takeoffPanelDestroyed() {
    this.store.dispatch(TakeoffPanelAction.panelDestroyed());
  }
}
