import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { TakeoffState } from './takeoff.reducer';
import { takeoffQuery } from './takeoff.selectors';
import { LoadTakeoff, SaveTakeoff, DeleteTakeoff, UnloadTakeoff, AddTakeoffCanvasCommand, ClearTakeoffCanvasCommand, ChangeTakeoffScale } from './takeoff.actions'; //WriteAuditRecord 
import { TakeoffDeleteRequest } from './models/takeoff-delete';
import { CanvasCommand } from './models/canvasCommand';
import { TakeoffViewModel } from './models/takeoff-model'
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TakeoffFacade {

  payloadCache = new Map();

  loaded$ = this.store.select(takeoffQuery.getLoaded);
  allTakeoff$ = this.store.select(takeoffQuery.getAllTakeoff);
  canvasMetrics$ = this.store.select(takeoffQuery.getCanvasMetrics);
  auditTrail$ = this.store.select(takeoffQuery.getAuditTrail);
  selectedTakeoff$ = this.store.select(takeoffQuery.getSelectedTakeoff);
  canvasCommands$ = this.store.select(takeoffQuery.getTakeoffCanvasCommands);
  activeCommand$ = this.store.select(takeoffQuery.getActiveCanvasCommand);
  footerPriceTotal$ = this.store.select(takeoffQuery.getFooterPriceTotal);
  footerLaborTotal$ = this.store.select(takeoffQuery.getFooterLaborTotal);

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

    if (takeoffModel.primaryPayload && takeoffModel.secondaryPayload) {
      console.log('saveTakeoff facade dispatch called');
      this.store.dispatch(new SaveTakeoff(takeoffModel, counts));      
    }
    else if (!takeoffModel.primaryPayload) {
      this.payloadCache.set(takeoffModel.itemId, takeoffModel);
    }
    else if (takeoffModel.primaryPayload && !takeoffModel.secondaryPayload) {
      // see if there's a secondary payload cached
      const target = this.payloadCache.get(takeoffModel.itemId);
      if (target) {

        takeoffModel.secondaryPayload = target.secondaryPayload;

        takeoffModel.secondaryPayload.quantity = parseFloat(counts.countedLength === 0 ? this.roundTo(counts.countedCount, 2) : this.roundTo(counts.countedLength, 2));
        //this.payloadCache.delete(takeoffModel.itemId);
      }
      // send it 
      console.log('saveTakeoff facade dispatch called');
      this.store.dispatch(new SaveTakeoff(takeoffModel, counts));      
    }
  }

  saveManualTakeoff(takeoffModel: TakeoffViewModel, counts: any) {
    this.store.dispatch(new SaveTakeoff(takeoffModel, counts));      
  }


  roundTo(n, digits) {
    let negative = false;
    if (!digits) {
      digits = 0;
    }
    if (n < 0) {
      negative = true;
      n = n * -1;
    }
    const multiplicator = Math.pow(10, digits);
    n = parseFloat((n * multiplicator).toFixed(11));
    n = (Math.round(n) / multiplicator).toFixed(digits);
    if (negative) {
      n = (n * -1).toFixed(digits);
    }
    return n;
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
    //console.log('delteFacadecalled');
    this.store.dispatch(new DeleteTakeoff(data));
  }

  changeScale(drawingId: string, scale: any) {
    this.store.dispatch(new ChangeTakeoffScale(drawingId, scale));
  }

  // writeAuditRecord(write: boolean){
  //   this.store.dispatch(new WriteAuditRecord(write));
  // }
}
