import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { TakeoffState } from './takeoff.reducer';
import { takeoffQuery } from './takeoff.selectors';
import { LoadTakeoff, SaveTakeoff, DeleteAllTakeoff, UnloadTakeoff, AddTakeoffCanvasCommand, ClearTakeoffCanvasCommand } from './takeoff.actions';
import { TakeoffViewModel } from '@hcworkspace/persist';
import { TakeoffDeleteAll } from '../../takeoff/models/takeoff-delete';
import { CanvasCommand } from '../../takeoff/models/canvasCommand';

@Injectable({
  providedIn: 'root'
})
export class TakeoffFacade {


  loaded$ = this.store.select(takeoffQuery.getLoaded);
  allTakeoff$ = this.store.select(takeoffQuery.getAllTakeoff);
  selectedTakeoff$ = this.store.select(takeoffQuery.getSelectedTakeoff);
  canvasCommands$ = this.store.select(takeoffQuery.getTakeoffCanvasCommands);

  constructor(private store: Store<{ takeoff: TakeoffState }>) {}

  loadAll(drawingId: string) {
    this.store.dispatch(new LoadTakeoff(drawingId));
  }

  drawingSelected() {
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

  deleteAllTakeoffByIds(drawingId: string, deleteIds: any) {
    const data : TakeoffDeleteAll = {
      drawingId : drawingId,
      takeoffIds: deleteIds
    };
    this.store.dispatch(new DeleteAllTakeoff(data));
  }
}
