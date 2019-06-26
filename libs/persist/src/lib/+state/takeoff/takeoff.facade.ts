import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { TakeoffState } from './takeoff.reducer';
import { takeoffQuery } from './takeoff.selectors';
import { LoadTakeoff, SaveTakeoff, DeleteTakeoff, UnloadTakeoff, AddTakeoffCanvasCommand, ClearTakeoffCanvasCommand, ChangeTakeoffScale } from './takeoff.actions';
import { TakeoffDeleteRequest } from '../../takeoff/models/takeoff-delete';
import { CanvasCommand } from '../../takeoff/models/canvasCommand';
import { TakeoffViewModel} from  '../../takeoff/models/takeoff-model'
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TakeoffFacade {

  loaded$ = this.store.select(takeoffQuery.getLoaded);
  allTakeoff$ = this.store.select(takeoffQuery.getAllTakeoff);
  canvasMetrics$ = this.store.select(takeoffQuery.getCanvasMetrics);
  auditTrail$ = this.store.select(takeoffQuery.getAuditTrail);
  selectedTakeoff$ = this.store.select(takeoffQuery.getSelectedTakeoff);
  canvasCommands$ = this.store.select(takeoffQuery.getTakeoffCanvasCommands);
  activeCommand$ = this.store.select(takeoffQuery.getActiveCanvasCommand);
  footerPriceTotal$ = this.store.select(takeoffQuery.getFooterPriceTotal);
  footerLaborTotal$ = this.store.select(takeoffQuery.getFooterLaborTotal);

  private collapseTicksheetPanel:  BehaviorSubject<boolean> = new BehaviorSubject(false);
  onCollapseTicksheetPanel = this.collapseTicksheetPanel.asObservable();

  constructor(private store: Store<{ takeoff: TakeoffState }>) {}


 CollapseTicksheetPanel(ticksheetPanelCollapsed: boolean){
  this.collapseTicksheetPanel.next(ticksheetPanelCollapsed);
}

  loadAll(drawingId: string) {
    this.store.dispatch(new LoadTakeoff(drawingId));
  }

  unloadTakeoff() {
    this.store.dispatch(new UnloadTakeoff());
  }

  saveTakeoff(takeoffModel: TakeoffViewModel, counts: any) {
    this.store.dispatch(new SaveTakeoff(takeoffModel, counts));
  }

  addCanvasCommand(command: CanvasCommand) {
    this.store.dispatch(new AddTakeoffCanvasCommand(command));
  }

  clearCanvasCommand(id: string) {
    this.store.dispatch(new ClearTakeoffCanvasCommand(id));
  }

  deleteTakeoff(drawingId: string, deleteId: any) {
    const data : TakeoffDeleteRequest = {
      drawingId : drawingId,
      groupId: deleteId
    };
    this.store.dispatch(new DeleteTakeoff(data));
  }

  changeScale(drawingId: string, scale: any) {
    this.store.dispatch(new ChangeTakeoffScale(drawingId, scale));
  }
}
