import { Component, OnInit, OnDestroy, HostListener, ChangeDetectionStrategy } from '@angular/core';

import { takeWhile, map, take } from 'rxjs/operators';
import { getCurrencySymbol } from '@angular/common';
import { Router } from '@angular/router';
import * as _ from 'lodash';
import { watch } from 'rxjs-watcher';
import { ToolsService } from '@hcworkspace/canvas';
import { combineLatest, Observable } from 'rxjs';
import { StateService, TakeoffFacade } from '@hcworkspace/hcui/old-takeoff/data-access';
import {
  AuditTrailRecord,
  TakeoffViewModel,
  CanvasObject,
  CanvasCommandRequest,
  COMMAND
} from '@hcworkspace/data-models/estimate-models';
import { PicklistsFacade } from '@hcworkspace/hcui/picklist/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access'
import { InstructionsService } from '../../services/instructions.service';
@Component({
  selector: 'mep-detached-ticksheet',
  templateUrl: './detached-ticksheet.component.html',
  styleUrls: ['./detached-ticksheet.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})

//devnote: this component is in play only when the canvas is not present
export class DetachedTicksheetComponent implements OnInit, OnDestroy {
  activeAuditTrail: AuditTrailRecord[] = null;
  activeCommand = null;
  activeDrawing = null;
  activeDrawing$;
  activeEstimate = null;
  alive = true;
  currency$ = this.estimatesFacade.currency$;
  currencySymbol$: Observable<string>;
  isCreatingJobItem$ = this.picklistFacade.isCreatingJobItem$;
  isEUContent: boolean;
  isGettingPricing$ = this.picklistFacade.isGettingPricing$;
  isNewApplicationNavigationEnabled$: Observable<boolean>;
  loadTickSheetBusy$ = this.takeoffFacade.loaded$;
  selectedEstimateId = '';
  selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
  showScaleInstructions$ = this.ticksheetService.showScaleInstructions$(false);
  showTakeoffInstructions$ = this.ticksheetService.showTakeoffInstructions$();
  sortDate = new Date(1970, 5, 1, 0, 0, 0, 0);
  takeoffDeleting$ = this.takeoffFacade.takeoffDeleting$;
  takeoffSaving$ = this.takeoffFacade.takeoffSaving$;

  constructor(
    private takeoffFacade: TakeoffFacade,
    private toolsService: ToolsService,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private router: Router,
    private ticksheetService: InstructionsService,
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
    this.isNewApplicationNavigationEnabled$ = this.takeoffStateService.featureNewApplicationNavigation$;
  }

  ngOnInit() {
    this.currencySymbol$ = this.estimatesFacade.currency$.pipe(
      take(1),
      map(data => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );
      
    this.activeEstimate = this.estimatesFacade.selectedEstimate$;
    this.activeCommand = this.takeoffFacade.activeCommand$;

    this.streamDrawingSelected();
    this.streamAuditTrail();

    this.takeoffStateService.isEUContent$.pipe(
      take(1)
    ).subscribe(result => this.isEUContent = result);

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
          this.selectedEstimateId = selectedEstimateId;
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

  onTicksheetCanvasEvent(request: CanvasCommandRequest) {
    this.processCommandRequest(request);
  }

  processCommandRequest(request: CanvasCommandRequest) {
    switch (request.command) {
      case COMMAND.startRun:
        this.takeoffFacade.startRun(request.commandArgs, null);
        break;
      case COMMAND.updateRun:
        this.takeoffFacade.updateRun(request.commandArgs, null, this.isEUContent);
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
      case COMMAND.hideAnnotationsByTakeoffIdsOnCanvas:
        const command = this.toolsService.buildHideTakeoffsOnCanvasCommand(request.commandArgs);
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
