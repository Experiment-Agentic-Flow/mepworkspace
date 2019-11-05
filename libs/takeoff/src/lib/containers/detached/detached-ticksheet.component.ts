import { Component, OnInit, OnDestroy} from '@angular/core';
import { AuditTrailRecord, TakeoffFacade, EstimatesFacade, TakeoffViewModel,  PicklistsFacade } from '@hcworkspace/persist';
import { DrawingsFacade } from '@hcworkspace/drawings';
import { takeWhile, map, take } from 'rxjs/operators';
import { getCurrencySymbol } from '@angular/common';
import { Router } from '@angular/router';
import * as _ from 'lodash';
import { watch } from 'rxjs-watcher';
<<<<<<< HEAD:libs/takeoff/src/lib/containers/detached/detached-ticksheet.component.ts
import { TicksheetService } from '@hcworkspace/ticksheet';
import { ToolsService, CanvasCommandRequest, COMMAND } from '@hcworkspace/canvas';
=======
import { TicksheetService } from '../../services/ticksheet.service';
import { combineLatest } from 'rxjs';
>>>>>>> develop:libs/ticksheet/src/lib/containers/ticksheet/ticksheet.component.ts

@Component({
  selector: 'mep-detached-ticksheet',
  templateUrl: './detached-ticksheet.component.html',
  styleUrls: ['./detached-ticksheet.component.css']
})

//devnote: this component is in play only when the canvas is not present
export class DetachedTicksheetComponent implements OnInit, OnDestroy {

  activeAuditTrail: AuditTrailRecord[] = null;

  activeDrawing = null;
  activeDrawing$;

  activeEstimate = null;
  activeCommand = null;
  alive = true;
  currencyCode: string;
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
    private picklistFacade: PicklistsFacade) {

      this.activeDrawing$ = combineLatest([this.drawingsFacade.selectedDrawing$, this.estimatesFacade.selectedPhysicalDrawing$]).pipe(
        takeWhile(() => this.alive),     
        map(([selectedDrawing, selectedPhysicalDrawing]) => {
          if (selectedPhysicalDrawing) {
            drawingsFacade.clearSelectedDrawing();
           return selectedPhysicalDrawing;
          }
         
          return selectedDrawing;
        }));
     }

  ngOnInit() {
    this.currency$.pipe(take(1)).subscribe(currency => {
      if(currency){
        this.currencyCode = getCurrencySymbol(currency.toString(),"narrow");}
    });

    this.activeEstimate = this.estimatesFacade.selectedEstimates$;
    this.activeCommand = this.takeoffFacade.activeCommand$;

    this.streamDrawingSelected();
    this.streamAuditTrail();
  }


  private streamDrawingSelected() {
    combineLatest([this.drawingsFacade.selectedDrawing$, this.estimatesFacade.selectedPhysicalDrawing$,this.estimatesFacade.selectedEstimateId$]).pipe(
      takeWhile(() => this.alive))
      .subscribe(([selectedDrawing, selectedPhysicalDrawing, selectedEstimateId]) => {
        if (selectedPhysicalDrawing) {
          this.activeDrawing = selectedPhysicalDrawing;
          this.takeoffFacade.unloadTakeoff();
          this.takeoffFacade.loadAll(selectedPhysicalDrawing.id);
        }
        else if (selectedDrawing) {
          this.activeDrawing = selectedDrawing;
          this.takeoffFacade.unloadTakeoff();
          this.takeoffFacade.loadAll(selectedDrawing.id);
        }
        else {
          //Choose No drawing
          this.activeDrawing = {
            id: selectedEstimateId,
            name: "No Drawing"
          };
          this.takeoffFacade.unloadTakeoff();
          this.takeoffFacade.loadAll(selectedEstimateId);
        }
      });
  }

  //devnote: this is the ticksheet grid datasource
  private streamAuditTrail() {
    this.takeoffFacade.auditTrail$.pipe(watch('ticksheetSmartContainerAuditTrail', 5000), takeWhile(() => this.alive))
      .subscribe(data => {
        this.activeAuditTrail = _.cloneDeep(data);
      });
  }

  onTicksheetDataEvent(event: any) {

    const objectToSave: TakeoffViewModel = {
      groupId: this.activeDrawing.id,
      itemId: event.id,
      auditType: 'composite',
      primaryPayload: null,
      secondaryPayload: event
    };

    objectToSave.secondaryPayload.drawingName = this.activeDrawing.name;
    this.takeoffFacade.saveTakeoff(objectToSave, null);
  }

  onTicksheetCanvasEvent(request: CanvasCommandRequest) {
    this.processCommandRequest(request);

  }

  processCommandRequest(request: CanvasCommandRequest) {
    let command = null;

    switch (request.command) {
      case COMMAND.startRun:
        command = this.toolsService.buildAddTakeoffCommand(request.commandArgs);
        this.takeoffFacade.runStarted(request.commandArgs.takeoffId);
        break;
      case COMMAND.endRun:
        command = this.toolsService.buildEndTakeoffCommand();
        this.takeoffFacade.runEnded("");
        break;
      case COMMAND.cancelRun:
        command = this.toolsService.buildCancelTakeoffCommand();
        this.takeoffFacade.runCancelled("");
        break;
      case COMMAND.deleteByTakeoffId:
        command = this.toolsService.buildDeleteTakeoffCommand(request.commandArgs);
        break;
      default:
        console.log('No handler for ticksheet canvas event' + request.command);
        break;
    }

    if (command)
      this.takeoffFacade.addCanvasCommand(command);
  }

  navigateSummary() {
    this.router.navigate(['summary']);
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
