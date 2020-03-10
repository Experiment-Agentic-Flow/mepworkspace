import { Component, OnInit, OnDestroy, HostListener, ChangeDetectionStrategy } from '@angular/core';
import {
  TakeoffFacade,
  EstimatesFacade,
  PicklistsFacade
} from '@hcworkspace/persist';
import { DrawingsFacade } from '@hcworkspace/drawings';
import { takeWhile, map, take, filter, tap, delay, takeUntil, distinct } from 'rxjs/operators';
import { getCurrencySymbol } from '@angular/common';
import { Router } from '@angular/router';
import * as _ from 'lodash';
import { watch } from 'rxjs-watcher';

import { ToolsService } from '@hcworkspace/canvas';
import { combineLatest, Observable, merge, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TicksheetService } from '../../services/ticksheet.service';
import { AuditTrailRecord, TakeoffViewModel, CanvasObject, CanvasCommandRequest, COMMAND } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-detached-ticksheet',
  templateUrl: './detached-ticksheet.component.html',
  styleUrls: ['./detached-ticksheet.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})

//devnote: this component is in play only when the canvas is not present
export class DetachedTicksheetComponent implements OnInit, OnDestroy {
  activeAuditTrail: AuditTrailRecord[] = null;

  activeDrawing = null;
  activeDrawing$;

  activeEstimate = null;
  activeCommand = null;
  alive = true;
  currencySymbol$: Observable<string>;
  currency: string;
  isUkLicense: boolean;

  showTakeoffInstructions$ = this.ticksheetService.showTakeoffInstructions$();
  showScaleInstructions$ = this.ticksheetService.showScaleInstructions$(false);
  loadTickSheetBusy$ = this.takeoffFacade.loaded$;
  takeoffSaving$ = this.takeoffFacade.takeoffSaving$;
  takeoffDeleting$ = this.takeoffFacade.takeoffDeleting$;
  isCreatingJobItem$ = this.picklistFacade.isCreatingJobItem$;
  isGettingPricing$ = this.picklistFacade.isGettingPricing$;
  selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
  sortDate = new Date(1970, 5, 1, 0, 0, 0, 0);

  constructor(
    private takeoffFacade: TakeoffFacade,
    private toolsService: ToolsService,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private router: Router,
    private ticksheetService: TicksheetService,
    private picklistFacade: PicklistsFacade,
    private takeoffStateService: StateService
  ) {
    this.activeDrawing$ = combineLatest([
      this.drawingsFacade.selectedDrawing$,
      this.estimatesFacade.selectedPhysicalDrawing$
    ]).pipe(
      takeWhile(() => this.alive),
      map(([selectedDrawing, selectedPhysicalDrawing]) => {
        if (selectedPhysicalDrawing) {
          drawingsFacade.clearSelectedDrawing();
          return selectedPhysicalDrawing;
        }
        return selectedDrawing;
      })
    );
  }

  ngOnInit() {
    this.currencySymbol$ = this.estimatesFacade.currency$.pipe(
      take(1),
      map(data => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );

    this.activeEstimate = this.estimatesFacade.selectedEstimates$;
    this.activeCommand = this.takeoffFacade.activeCommand$;

    this.streamDrawingSelected();
    this.streamAuditTrail();

    this.takeoffStateService.isUkLicense$.pipe(
      take(1)
    ).subscribe(result => this.isUkLicense = result);
  }

  private streamDrawingSelected() {
    const deactivate$ = this.estimatesFacade.selectedEstimateId$.pipe(filter(selectedId => !selectedId));
    
    combineLatest([
      merge(this.drawingsFacade.selectedDrawing$, this.estimatesFacade.selectedPhysicalDrawing$),
      this.estimatesFacade.selectedEstimateId$
    ])
      .pipe(
        // When the user logs out the root state is wiped which will result in all source observables emitting null.
        // The problem lies in that one of the source observables will emit this null state first, causing combineLatest to execute and use the
        // latest values from the other two, of which neither will have emitted the null state at that point, resulting in a race condition.
        // The delay is to allow for all source obserables to catch up and emit the null state. We can then deactivate the stream using the takeUntil operator below.
        delay(20),
        takeUntil(deactivate$),
        takeWhile(() => this.alive),
        distinct(),
        map(([selectedDrawing, selectedEstimateId]) => selectedDrawing || { id: selectedEstimateId, name: 'No Drawing' })
      )
      .subscribe(activeDrawing => {
          this.activeDrawing = activeDrawing;
          this.takeoffFacade.unloadTakeoff();
          this.takeoffFacade.loadAll(activeDrawing.id);
      });
  }

  //devnote: this is the ticksheet grid datasource
  private streamAuditTrail() {
    this.takeoffFacade.auditTrail$
      .pipe(
        watch('ticksheetSmartContainerAuditTrail', 5000),
        takeWhile(() => this.alive)
      )
      .subscribe(data => {
        this.activeAuditTrail = _.cloneDeep(data);
      });
  }

  onTicksheetDataEvent(event: any) {
    const objectToSave: TakeoffViewModel = {
      groupId: this.activeDrawing.id,
      itemId: event.takeoff.id,
      auditType: 'composite',
      primaryPayload: event.metrics ? this.extractRawShape(event.metrics) : null,
      secondaryPayload: event.takeoff
    };
    objectToSave.secondaryPayload.drawingName = this.activeDrawing.name;

    this.takeoffFacade.saveTakeoff(objectToSave, null);
    // this.takeoffFacade.runEnded(true);
  }

  extractRawShape(objects) {
    const rawShapes: CanvasObject[] = [];
    for (const obj of objects) {
      rawShapes.push(JSON.parse(obj.rawShape));
    }
    return rawShapes;
  }

  onTicksheetCanvasEvent(request: CanvasCommandRequest) {
    this.processCommandRequest(request);
  }

  processCommandRequest(request: CanvasCommandRequest) {
    switch (request.command) {
      case COMMAND.startRun:
        this.takeoffFacade.startRun(request.commandArgs, null);
        break;
      case COMMAND.updateRun:
        this.takeoffFacade.updateRun(request.commandArgs, null, this.isUkLicense);
        break;
      case COMMAND.endRun:
        this.takeoffFacade.endNewRun(true, {
          drawingId: this.activeDrawing.id,
          system: true,
          item: false,
          size: false
        });
        break;
      case COMMAND.cancelRun:
        this.takeoffFacade.runCancelled();
        break;
      case COMMAND.deleteByTakeoffId:
        const command = this.toolsService.buildDeleteTakeoffCommand(request.commandArgs);
        this.takeoffFacade.addCanvasCommand(command);
        break;
      default:
        break;
    }
  }

  navigateSummary() {
    this.router.navigate(['summary']);
  }

  ngOnDestroy() {
    this.alive = false;
    this.takeoffFacade.runCancelled();
  }

  @HostListener('window:beforeunload', ['$event'])
  beforeunloadHandler(event) {
    this.takeoffFacade.runCancelled();
  }
}
