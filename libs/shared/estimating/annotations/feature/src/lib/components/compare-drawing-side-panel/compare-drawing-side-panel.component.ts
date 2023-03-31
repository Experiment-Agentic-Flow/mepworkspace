import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { Drawing, DrawingOverlay, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { combineLatest, Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-drawing-compare-side-panel',
  templateUrl: './compare-drawing-side-panel.component.html',
  styleUrls: ['./compare-drawing-side-panel.component.scss'],
})
export class DrawingCompareSidePanelComponent implements OnDestroy {
  @Input() isOpen: boolean;

  @Output() drawingComparePanelCancelled = new EventEmitter();
  @Output() compareDrawingClicked = new EventEmitter();
  @Output() showOverlayClicked = new EventEmitter<{
    show: boolean,
    overlayId: string
  }>();
  @Output() currentOverlayChange = new EventEmitter<DrawingOverlay>();

  private readonly unsubscribe = new Subject();
  savedOverlays$: Observable<DrawingOverlay[]>;
  savedOverlays: DrawingOverlay[];
  activeDrawing: Drawing;

  private _currentOverlay: DrawingOverlay;
  @Input() set currentOverlay(value: DrawingOverlay) {
    if(value === null) {
      this.canvasManager.removeOverlayImage();
    }
    else {
      this.setOverlayImageOnCanvas(value);
    }
    this._currentOverlay = value;
    this.currentOverlayChange.emit(value);
  }
  get currentOverlay(): DrawingOverlay {
    return this._currentOverlay;
  }

  constructor(
    private stateService: StateService,
    private canvasManager: CanvasManager
  ) {
    stateService.selectedEstimateId$.pipe(takeUntil(this.unsubscribe)).subscribe((estimateId) => {
      this.stateService.getDrawingOverlays(estimateId);
    });

    this.savedOverlays$ = combineLatest([stateService.drawingOverlays$, stateService.selectedDrawing$]).pipe(
      takeUntil(this.unsubscribe),
      map(([savedOverlays, selectedDrawing]) => {
        this.activeDrawing = selectedDrawing;
        this.savedOverlays = savedOverlays.filter(
          (overlay) =>
            overlay.initialDrawingId === selectedDrawing.id || overlay.revisedDrawingId === selectedDrawing.id
        );
        return this.savedOverlays;
      })
    );
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  onPanelClosed() {
    this.drawingComparePanelCancelled.emit();
  }

  onCompareDrawingsButtonClicked() {
    this.compareDrawingClicked.emit();
  }

  onDeleteClicked(e){
    if (this.currentOverlay?.id === e.id){
      this.currentOverlay = null;
    }
    this.stateService.deleteDrawingOverlay(e.id);
  }
  
  onShowOverlayClicked(e){
    const overlay = this.savedOverlays.find(x => x.id === e.overlayId)
    if (overlay && e.show === true){
      this.currentOverlay = overlay;
    }
    else{
      this.currentOverlay = null;
    }
  }

  private setOverlayImageOnCanvas(drawingOverlay: DrawingOverlay) {
    let overlayDrawingPath: string;
    let overlayMatrix: TransformMatrix;
    let invertOverlayMatrix = false;
    if (drawingOverlay.revisedDrawingId === this.activeDrawing.id) {
      // revised is active => overlay is the initial
      overlayDrawingPath = drawingOverlay.initialDrawingPath;

      if (this.activeDrawing.transformMatrix) {
        overlayMatrix = drawingOverlay.initialDrawingMatrix;
      } else {
        // the active image will not have the matrix if the overlay
        // was created without copying annotations
        invertOverlayMatrix = true;
        overlayMatrix = drawingOverlay.revisedDrawingMatrix;
      }
    } else {
      // original is active => overlay is the revised
      overlayDrawingPath = drawingOverlay.revisedDrawingPath;
      overlayMatrix = drawingOverlay.revisedDrawingMatrix;
    }

    this.canvasManager.setOverlayImage({
      overlayDrawingPath,
      overlayMatrix,
      invertOverlayMatrix,
      overlayColor: drawingOverlay.revisedDrawingColor,
      activeColor: drawingOverlay.initialDrawingColor,
    }).catch(() => {
      console.error('Setting overlay image on canvas failed.');
    });
  }
}
