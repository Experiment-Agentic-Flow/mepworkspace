import { Component, OnInit, OnDestroy, HostListener, ChangeDetectionStrategy } from '@angular/core';
import {
  AuditTrailRecord,
  TakeoffFacade,
  EstimatesFacade,
  TakeoffViewModel,
  PicklistsFacade
} from '@hcworkspace/persist';
import { DrawingsFacade } from '@hcworkspace/drawings';
import { takeWhile, map, take } from 'rxjs/operators';
import { getCurrencySymbol } from '@angular/common';
import { Router } from '@angular/router';
import * as _ from 'lodash';
import { watch } from 'rxjs-watcher';
import { TicksheetService } from '@hcworkspace/ticksheet';
import { ToolsService, CanvasCommandRequest, COMMAND, CanvasObject } from '@hcworkspace/canvas';
import { combineLatest, Observable } from 'rxjs';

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

  showTakeoffInstructions$ = this.ticksheetService.showTakeoffInstructions$();
  showScaleInstructions$ = this.ticksheetService.showScaleInstructions$(false);
  loadTickSheetBusy$ = this.takeoffFacade.loaded$;
  takeoffSaving$ = this.takeoffFacade.takeoffSaving$;
  takeoffDeleting$ = this.takeoffFacade.takeoffDeleting$;
  isCreatingJobItem$ = this.picklistFacade.isCreatingJobItem$;
  isGettingPricing$ = this.picklistFacade.isGettingPricing$;
  currency$ = this.estimatesFacade.currency$;
  sortDate = new Date(1970, 5, 1, 0, 0, 0, 0);

  constructor(
    private takeoffFacade: TakeoffFacade,
    private toolsService: ToolsService,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private router: Router,
    private ticksheetService: TicksheetService,
    private picklistFacade: PicklistsFacade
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
    this.currencySymbol$ = this.currency$.pipe(
      take(1),
      map(data => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );

    this.activeEstimate = this.estimatesFacade.selectedEstimates$;
    this.activeCommand = this.takeoffFacade.activeCommand$;

    this.streamDrawingSelected();
    this.streamAuditTrail();
  }

  private streamDrawingSelected() {
    combineLatest([
      this.drawingsFacade.selectedDrawing$,
      this.estimatesFacade.selectedPhysicalDrawing$,
      this.estimatesFacade.selectedEstimateId$
    ])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([selectedDrawing, selectedPhysicalDrawing, selectedEstimateId]) => {
        if (selectedPhysicalDrawing) {
          this.activeDrawing = selectedPhysicalDrawing;
          this.takeoffFacade.unloadTakeoff();
          this.takeoffFacade.loadAll(selectedPhysicalDrawing.id);
        } else if (selectedDrawing) {
          this.activeDrawing = selectedDrawing;
          this.takeoffFacade.unloadTakeoff();
          this.takeoffFacade.loadAll(selectedDrawing.id);
        } else {
          //Choose No drawing
          this.activeDrawing = {
            id: selectedEstimateId,
            name: 'No Drawing'
          };
          this.takeoffFacade.unloadTakeoff();
          this.takeoffFacade.loadAll(selectedEstimateId);
        }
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
  // onTicksheetDataEvent(event: any) {
  //   const objectToSave: TakeoffViewModel = {
  //     groupId: this.activeDrawing.id,
  //     itemId: event.id,
  //     auditType: 'composite',
  //     primaryPayload: null,
  //     secondaryPayload: event
  //   };

  //   objectToSave.secondaryPayload.drawingName = this.activeDrawing.name;
  //   this.takeoffFacade.saveTakeoff(objectToSave, null);
  // }

  onTicksheetCanvasEvent(request: CanvasCommandRequest) {
    this.processCommandRequest(request);
  }

  processCommandRequest(request: CanvasCommandRequest) {
    switch (request.command) {
      case COMMAND.startRun:
        this.takeoffFacade.startRun(request.commandArgs, null);
        break;
      case COMMAND.updateRun:
        this.takeoffFacade.updateRun(request.commandArgs, null);
        break;
      case COMMAND.endRun:
        // command = this.toolsService.buildEndTakeoffCommand();
        // this.takeoffFacade.endRun();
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
        //  console.log('No handler for ticksheet canvas event' + request.command);
        break;
    }

    // if (command)
    //   this.takeoffFacade.addCanvasCommand(command);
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
