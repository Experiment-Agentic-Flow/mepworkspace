import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { DrawingsFacade, VersionDrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, LinkedDrawingItem } from '@hcworkspace/shared/estimating/drawings/model';
import { filter, Subject, take, takeUntil } from 'rxjs';
import { DrawingVersioningFailure } from '@hcworkspace/shared/estimating/drawings/model';
import { ExtendedDrawing } from '../../models/extended-drawing';
import { Guid } from 'guid-typescript';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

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

  constructor(
    private drawingsFacade: DrawingsFacade, 
    private versionDrawingsFacade: VersionDrawingsFacade,
    private estimatesApi: EstimatesApi,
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


    this.versionDrawingsFacade.completedVersionDrawingRequest$.pipe(
      takeUntil(this.unsubscribe$),
      filter((request) => request?.completedSuccesfully))
      .subscribe(() => {
        this.inProgressDialogVisible = false;
        this.showDrawingVersioningResults();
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
    this.inProgressDialogVisible = true;

    var versionDrawingRequests = this.selectedLinkedDrawings.map(sld => {
      return {
        correlationId: Guid.create().toString(),
        originalDrawingId: sld.currentDrawing.id,    
        revisedDrawingId: sld.newDrawing.id,
        matrix: null,
        estimateId: this.estimateId
      }
    });

    this.versionDrawingsFacade.orchestrateCopyAnnotations(versionDrawingRequests);   
  }
  

  showDrawingVersioningResults(){
    //mock results based on selected linked drawings
    const correlationId = Guid.create().toString();
    const drawingVersioningResults = {
      correlationId: correlationId,
      totalSuccesses: 0,
      totalFailures: this.selectedLinkedDrawings.length,
      failures: []
    };
    this.selectedLinkedDrawings.forEach(ldi => {
      drawingVersioningResults.failures.push({ 
        correlationId: correlationId,
        originalDrawingId: ldi.currentDrawing.id, 
        originalDrawingName: ldi.currentDrawing.name,
        revisedDrawingId: ldi.newDrawing.id,
        estimateId: ldi.currentDrawing.estimateId,
      });
    });

    this.failures = drawingVersioningResults.failures;
    this.failuresDialogVisible = true;
  }


  onCancelDrawingVersioning(){
    this.inProgressDialogVisible = false;
  }

  onCloseFailuresDialog(){
    this.failuresDialogVisible = false;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    this.versionDrawingsFacade.disconnectVersionDrawingHub(this.estimateId);
  }
}
