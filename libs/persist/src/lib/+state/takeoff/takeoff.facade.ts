import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { TakeoffState } from './takeoff.reducer';
import { takeoffQuery } from './takeoff.selectors';
import { LoadTakeoff, SaveTakeoff, DeleteTakeoff, UnloadTakeoff, AddTakeoffCanvasCommand, ClearTakeoffCanvasCommand, ChangeTakeoffScale, WriteAuditRecord } from './takeoff.actions';
import { TakeoffDeleteRequest } from './models/takeoff-delete';
import { CanvasCommand } from './models/canvasCommand';
import { TakeoffViewModel } from './models/takeoff-model'
import { BehaviorSubject, Observable } from 'rxjs';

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
  writeAuditRecord$ = this.store.select(takeoffQuery.getWriteAuditRecord);

  private _isTicksheetCollapsed$ = new BehaviorSubject(false);
  isTicksheetCollapsed$: Observable<boolean> = this._isTicksheetCollapsed$ ;

  constructor(private store: Store<{ takeoff: TakeoffState }>) { }

  collapseTicksheetPanel(ticksheetPanelCollapsed: boolean) {
    this._isTicksheetCollapsed$.next(ticksheetPanelCollapsed);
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
    const data: TakeoffDeleteRequest = {
      drawingId: drawingId,
      groupId: deleteId
    };
    console.log('delteFacadecalled');
    this.store.dispatch(new DeleteTakeoff(data));
  }

  changeScale(drawingId: string, scale: any) {
    this.store.dispatch(new ChangeTakeoffScale(drawingId, scale));
  }

  writeAuditRecord(write: boolean){
    this.store.dispatch(new WriteAuditRecord(write));
  }
}
