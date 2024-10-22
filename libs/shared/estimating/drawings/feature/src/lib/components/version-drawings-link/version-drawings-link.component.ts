import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { DrawingsFacade, VersionDrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, LinkedDrawingItem, VersionDrawingRequest, VersionDrawingRequestStatus } from '@hcworkspace/shared/estimating/drawings/model';
import { Subject, takeUntil } from 'rxjs';
import { DrawingVersioningFailure } from '@hcworkspace/shared/estimating/drawings/model';
import { ExtendedDrawing } from '../../models/extended-drawing';
import { Guid } from 'guid-typescript';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SnackbarNames } from '@hcworkspace/shared/estimating/annotations/model';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-version-drawings-link',
  templateUrl: './version-drawings-link.component.html',
  styleUrls: ['./version-drawings-link.component.scss'],
})
export class VersionDrawingsLinkComponent implements OnInit, OnDestroy {
  @Output() close = new EventEmitter();
  @Input() selectedDrawings: Drawing[];
  unsubscribe$ = new Subject<void>();

  selectedCurrentDrawing: Drawing;
  drawingsSelectedQuantity: string;
  drawingsSelectedOfQuantity: string;
  selectedLinkedDrawings: LinkedDrawingItem[] = [];
  availableNewDrawings: ExtendedDrawing[];
  allCurrentDrawings: Drawing[];
  availableCurrentDrawings: Drawing[];
  inProgressDialogVisible = false;
  failuresDialogVisible = false;
  failures: DrawingVersioningFailure[] = [];
  estimateId = null;
  drawingVersioningSuccessSnackbarConfig = null;
  progressText = '';
  cancellingInProgress = false;
  cancelStarted$ = new Subject<void>();

  constructor(
    private drawingsFacade: DrawingsFacade,
    private versionDrawingsFacade: VersionDrawingsFacade,
    private estimatesApi: EstimatesApi,
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {
      this.estimatesApi.selectedEstimateId$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedEstimateId: string) => {
        this.estimateId = selectedEstimateId;
        this.versionDrawingsFacade.createVersionDrawingHubConnection(this.estimateId);
      });
  }

  ngOnInit(): void {
    this.allCurrentDrawings = this.selectedDrawings ? [... this.selectedDrawings] : [];
    this.availableCurrentDrawings = [...this.allCurrentDrawings];
    this.drawingsSelectedQuantity = "0";
    this.drawingsSelectedOfQuantity = this.allCurrentDrawings?.length.toString();
    this.drawingsFacade.currentActiveDrawings$.pipe(takeUntil(this.unsubscribe$)).subscribe((currentActiveDrawings) => {
      const updatedDrawingsList: ExtendedDrawing[] = currentActiveDrawings.filter((activeDrawing) => {
        return activeDrawing.isDigitalDrawing
        && !activeDrawing.hasAnnotations
        && !this.allCurrentDrawings.some(selectedDrawing => selectedDrawing.id === activeDrawing.id);
      }).map((drawing) => {
        return {...drawing, showLinkButton: false}
      });

      this.availableNewDrawings = [...updatedDrawingsList];
    });


    this.versionDrawingsFacade.requestsInProgress$.pipe(
      takeUntil(this.unsubscribe$))
      .subscribe((requestsInProgress) => {
        if (requestsInProgress.filter(r => r.status === null).length === 0) {
          this.inProgressDialogVisible = false;
          if (requestsInProgress.length > 0){
            this.showDrawingVersioningResults(requestsInProgress);
          }
        }
        else{
          const requestsCompleted = requestsInProgress.filter(
            r => r.status === VersionDrawingRequestStatus.CompletedSuccessfully 
            || r.status === VersionDrawingRequestStatus.Failed).length;
          const totalRequests = requestsInProgress.length;
          //If cancelling is in progress, don't update the requestsCompleted progress text
          //Just the cancelling text with the requestsCompleted at the time the cancel was started
          if (!this.cancellingInProgress) {
            this.progressText = this.translocoService.translate('drawingsFeature.batchDrawingVersioning.progressDialogText',
            {
              requestsCompleted: requestsCompleted,
              totalRequests: totalRequests,
            });
          }
          else{
            this.progressText = this.translocoService.translate('drawingsFeature.batchDrawingVersioning.cancelDialogText',
            {
              requestsCompleted: requestsCompleted,
              totalRequests: totalRequests,
            });
          }
        }

    });
  }

  cancelClicked() {
    this.close.emit();
  }

  onCurrentDrawingSelected(e: Drawing) {
    this.selectedCurrentDrawing = e;
  }

  onNewDrawingLinkClicked(e: ExtendedDrawing) {
    if (this.selectedCurrentDrawing) {
      const selectedNewDrawing = e;
      this.addLinkedDrawingItem(this.selectedCurrentDrawing, selectedNewDrawing);
    }
  }

  // build the available list from the all list, removing linked drawings.  This will preserve order
  getAvailableCurrentDrawings(): Drawing[] {
    let availableCurrentDrawings = [];
    this.allCurrentDrawings.forEach(drawing => {
      if ( ! this.selectedLinkedDrawings.some(ld => ld.currentDrawing.id === drawing.id))
        availableCurrentDrawings.push(drawing);
    });

    return availableCurrentDrawings;
  }

  onUnlinkDrawingsClicked(e: LinkedDrawingItem) {
    this.selectedLinkedDrawings = this.selectedLinkedDrawings.filter(ldi => ldi.currentDrawing.id !== e.currentDrawing.id);
    this.availableCurrentDrawings = this.getAvailableCurrentDrawings();
    this.availableNewDrawings = [...this.availableNewDrawings, e.newDrawing as ExtendedDrawing];
    this.drawingsSelectedQuantity = this.selectedLinkedDrawings.length.toString();
  }

  addLinkedDrawingItem(currentDrawing: Drawing, newDrawing: ExtendedDrawing){
    const arrowRight = '\u2B9E';

    this.selectedLinkedDrawings.push({
      currentDrawing: currentDrawing,
      newDrawing: newDrawing,
      drawingNamesTooltip: currentDrawing.name + '  ' + arrowRight + '  ' + newDrawing.name,
      showUnlinkButton: false
    });

    let indexCurrent = this.availableCurrentDrawings.indexOf(currentDrawing);

    this.availableCurrentDrawings = this.getAvailableCurrentDrawings();
    this.availableNewDrawings.splice(this.availableNewDrawings.findIndex((item) => item.id === newDrawing.id), 1);
    this.selectedCurrentDrawing = this.getDrawingByIndex(this.availableCurrentDrawings, indexCurrent); // keep selection so user can move through drawings
    this.drawingsSelectedQuantity = this.selectedLinkedDrawings.length.toString();
    newDrawing.showLinkButton = false;
  }

  getDrawingByIndex(drawings: Drawing[], index: number): Drawing {
    let drawing: Drawing = null;
    if (drawings.length) {
      // if off the end, pick the last
      if (index >= drawings.length) {
        index = drawings.length - 1;
      }

      drawing = drawings[index];
    }

    return drawing;
  }

  copyAnnotationsToNewVersions() {
    this.drawingVersioningSuccessSnackbarConfig = null;
    this.inProgressDialogVisible = true;
    this.cancellingInProgress = false;

    const versionDrawingRequests: VersionDrawingRequest[] = this.selectedLinkedDrawings.map(sld => {
      return {
        correlationId: Guid.create().toString(),
        originalDrawingId: sld.currentDrawing.id,
        originalDrawingName: sld.currentDrawing.name,
        revisedDrawingId: sld.newDrawing.id,
        transformMatrix: null,
        estimateId: this.estimateId,
        status: null
      }
    });

    this.versionDrawingsFacade.orchestrateCopyAnnotations(versionDrawingRequests);
    this.progressText = this.translocoService.translate('drawingsFeature.batchDrawingVersioning.progressDialogText',
      {
        requestsCompleted: 0,
        totalRequests: versionDrawingRequests.length,
      });
  }


  showDrawingVersioningResults(results: VersionDrawingRequest[]) {
    const drawingVersioningResults = {
      totalSuccesses: results.filter(r => r.status === VersionDrawingRequestStatus.CompletedSuccessfully).length,
      totalFailures: results.filter(r => r.status === VersionDrawingRequestStatus.Failed || r.status === VersionDrawingRequestStatus.Cancelled).length,
      failures: []
    };
    results.forEach(result => {
      if (result.status !== VersionDrawingRequestStatus.CompletedSuccessfully) {
        drawingVersioningResults.failures.push({
          correlationId: result.correlationId,
          originalDrawingId: result.originalDrawingId,
          originalDrawingName: result.originalDrawingName,
          revisedDrawingId: result.revisedDrawingId,
          estimateId: result.estimateId,
        });
      }
    });

    if (results.length > 0){
      if(drawingVersioningResults.totalSuccesses === results.length) {
        this.drawingVersioningSuccessSnackbarConfig = {
          id: SnackbarNames.DrawingVersioningSuccess,
          content: this.translocoService.translate('drawingsFeature.batchDrawingVersioning.drawingVersioningSuccess',{
            totalDrawings: drawingVersioningResults.totalSuccesses
          }),
          type: 'snack-success',
          icon: '',
          showCloseBtn: true,
        };
      }
      else{
        this.inProgressDialogVisible = false;
        this.failures = drawingVersioningResults.failures;
        this.failuresDialogVisible = true;
      }
       //reload the drawings
       this.drawingsFacade.refreshDrawings(this.estimateId);
      //will need to be moved to only clear down the requests on success when retry functionality is implemented
      this.versionDrawingsFacade.orchestrateCopyAnnotationsToNewDrawingsCompleted();
    }
  }
  
  onCancelDrawingVersioning(){
    this.versionDrawingsFacade.requestsInProgress$.pipe(
      takeUntil(this.cancelStarted$))
      .subscribe((requestsInProgress) => {
        const requestsCompleted = requestsInProgress.filter(r => r.status !== null).length;
        const totalRequests = requestsInProgress.length;

        const correlationIds = [];
        requestsInProgress.forEach(request => {
          if (request.status === null){
            correlationIds.push(request.correlationId);
          }
        });

        this.progressText = this.translocoService.translate('drawingsFeature.batchDrawingVersioning.cancelDialogText',
        {
          requestsCompleted: requestsCompleted,
          totalRequests: totalRequests,
        });
        this.cancellingInProgress = true;

        //Only call the server when the requestsInProgress are in state
        if (correlationIds.length > 0){
          this.versionDrawingsFacade.orchestrateCopyAnnotationsToNewDrawingsCancelled(correlationIds, this.estimateId);
          this.cancelStarted$.next();
        }
      });

  }

  drawingVersioningSuccessCloseClicked(){
    this.drawingVersioningSuccessSnackbarConfig = null;
  }

  onCloseFailuresDialog(){
    this.failuresDialogVisible = false;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    this.versionDrawingsFacade.disconnectVersionDrawingHub(this.estimateId);
  }
}
