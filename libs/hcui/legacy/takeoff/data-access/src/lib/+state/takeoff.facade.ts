import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { takeoffQuery } from './takeoff.selectors';
import {
  LoadTakeoff,
  SaveTakeoff,
  DeleteTakeoff,
  UnloadTakeoff,
  AddTakeoffCanvasCommand,
  ClearTakeoffCanvasCommand,
  ChangeTakeoffScale,
  ApiErrorTakeoff,
  NewRunCancelled,
  NewRunUpdated,
  UpdateNewRunQuantity,
  EndNewRun,
  StartNewRun,
  CancelNewRun,
  CollapseTicksheetPanel,
  LoadUniqueLuckinsTakeoffItems,
  AddNewLuckinsTakeoffItem,
  UpdateNewRunSize,
} from './takeoff.actions';
import { DateutilsService } from '@hcworkspace/shared/legacy/utils-common';
import {
  TakeoffViewModel,
  AuditTrailRecord,
  RunIncludes,
  TakeoffDeleteRequest,
  UniqueTakeoffs,
} from '@hcworkspace/hcui/legacy/takeoff/model';
import { CanvasCommand, CanvasObject } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TakeoffState } from './takeoff.reducer';

@Injectable({
  providedIn: 'root',
})
export class TakeoffFacade {
  sortDate = new Date(1970, 5, 1, 0, 0, 0, 0);
  payloadCache = new Map();

  loaded$ = this.store.select(takeoffQuery.getLoaded);
  allTakeoff$ = this.store.select(takeoffQuery.getAllTakeoff);
  canvasMetrics$ = this.store.select(takeoffQuery.getCanvasMetrics);
  auditTrail$ = this.store.select(takeoffQuery.getAuditTrail);
  selectedTakeoff$ = this.store.select(takeoffQuery.getSelectedTakeoff);
  canvasCommands$ = this.store.select(takeoffQuery.getTakeoffCanvasCommands);
  activeCommand$ = this.store.select(takeoffQuery.getActiveCanvasCommand);
  activeCommandNewGraphical$ = this.store.select(takeoffQuery.getActiveCanvasCommandNewGraphical);
  footerPriceTotal$ = this.store.select(takeoffQuery.getFooterPriceTotal);
  footerLaborTotal$ = this.store.select(takeoffQuery.getFooterLaborTotal);
  takeoffSaving$ = this.store.select(takeoffQuery.getTakeoffSaving);
  takeoffDeleting$ = this.store.select(takeoffQuery.getTakeoffDeleting);
  isTicksheetCollapsed$ = this.store.select(takeoffQuery.getIsTicksheetCollapsed);
  runActive$ = this.store.select(takeoffQuery.getRunActive);
  newRun$ = this.store.select(takeoffQuery.getNewRun);
  runValid$ = this.store.select(takeoffQuery.getRunValid);
  uniqueLuckinsTakeoffItems$ = this.store.select(takeoffQuery.getLuckinsTakeoffItems);
  customSizeCreated$ = this.store.select(takeoffQuery.getCustomSizeCreated);

  constructor(private store: Store<{ takeoff: TakeoffState }>, private dateUtilsService: DateutilsService) {}

  collapseTicksheetPanel(ticksheetPanelCollapsed: boolean) {
    this.store.dispatch(new CollapseTicksheetPanel(ticksheetPanelCollapsed));
  }

  loadAll(drawingId: string) {
    this.store.dispatch(new LoadTakeoff(drawingId));
  }

  unloadTakeoff() {
    this.store.dispatch(new UnloadTakeoff());
  }

  saveTakeoff(takeoffModel: TakeoffViewModel, counts: any) {
    //devnote: means we have ticksheet record with canvas takeoff
    if (takeoffModel.primaryPayload && takeoffModel.secondaryPayload) {
      this.store.dispatch(new SaveTakeoff(takeoffModel, counts));
    }
    //devnote: means we have an annotation vs count or length like an arrow
    else if (!takeoffModel.primaryPayload) {
      this.payloadCache.set(takeoffModel.itemId, takeoffModel);
      if (
        takeoffModel.secondaryPayload.quantity > 0 ||
        this.dateUtilsService.compareDate(takeoffModel.secondaryPayload.sortOrder, this.sortDate) !== 0
      ) {
        this.saveManualTakeoff(takeoffModel, counts);
      }
    }
    //devnote: means we have takeoff so, let's snag the possibly cached secondary payload
    else if (takeoffModel.primaryPayload && !takeoffModel.secondaryPayload) {
      // see if there's a secondary payload cached
      const target = this.payloadCache.get(takeoffModel.itemId);
      if (target) {
        takeoffModel.secondaryPayload = target.secondaryPayload;
        takeoffModel.secondaryPayload.quantity = parseFloat(
          counts.countedLength === 0 ? this.roundTo(counts.countedCount, 2) : this.roundTo(counts.countedLength, 2)
        );
        this.payloadCache.delete(takeoffModel.itemId);
      }
      // send it
      this.store.dispatch(new SaveTakeoff(takeoffModel, counts));
    }
  }

  saveManualTakeoff(takeoffModel: TakeoffViewModel, counts: any) {
    //devnote: we already checked for
    //(takeoffModel.secondaryPayload.quantity > 0 || this.dateUtilsService.compareDate(takeoffModel.secondaryPayload.sortOrder, this.sortDate) !== 0) {
    //in call to this method to avoid premature saves
    this.store.dispatch(new SaveTakeoff(takeoffModel, counts));
  }

  updateNewRunSize(newCustomSize: string) {
    this.store.dispatch(new UpdateNewRunSize(newCustomSize));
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

  startRun(drawingId: string, estimateId: string, options?: any) {
    this.store.dispatch(new StartNewRun(drawingId, estimateId, options));
  }

  updateRun(options: AuditTrailRecord, canvasMetrics: CanvasObject[], isUkLicense: boolean) {
    this.store.dispatch(new NewRunUpdated(options, canvasMetrics, isUkLicense));
  }

  updateNewRunQuantity(quantity: number, isUkLicense: boolean) {
    this.store.dispatch(new UpdateNewRunQuantity(quantity, isUkLicense));
  }

  endRun() {
    this.store.dispatch(new EndNewRun(false, null));
  }

  endNewRun(autoRun: boolean, includes?: RunIncludes) {
    this.store.dispatch(new EndNewRun(autoRun, includes));
  }

  cancelNewRun() {
    this.store.dispatch(new CancelNewRun());
  }

  runCancelled() {
    this.store.dispatch(new NewRunCancelled());
  }

  loadUniqueLuckinsTakeoffItems(estimateId: string) {
    this.store.dispatch(new LoadUniqueLuckinsTakeoffItems(estimateId));
  }

  addUniqueLuckinsTakeoffItem(newTakeoff: UniqueTakeoffs) {
    this.store.dispatch(new AddNewLuckinsTakeoffItem(newTakeoff));
  }

  deleteTakeoff(drawingId: string, deleteId: any) {
    const data: TakeoffDeleteRequest = {
      drawingId: drawingId,
      groupId: deleteId,
    };
    this.store.dispatch(new DeleteTakeoff(data));
  }

  changeScale(drawingId: string, scale: any) {
    this.store.dispatch(new ChangeTakeoffScale(drawingId, scale));
  }

  //used by all takeoff effects when api call fails
  raiseApiError(errorMessage: any) {
    this.store.dispatch(new ApiErrorTakeoff(errorMessage));
  }
}
