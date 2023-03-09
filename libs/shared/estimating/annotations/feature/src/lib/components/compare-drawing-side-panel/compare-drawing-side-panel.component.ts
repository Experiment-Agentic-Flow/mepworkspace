import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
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

  private readonly unsubscribe = new Subject();
  savedOverlays$: Observable<DrawingOverlay[]>;
  savedOverlays: DrawingOverlay[];
  activeDrawing: Drawing;

  private _currentOverlay: DrawingOverlay;
  @Input() set currentOverlay(value: DrawingOverlay) {
    if(value === null) {
      this.clearOverlayImage();
    }
    else {
      this.setOverlayImage(value);
    }
    this._currentOverlay = value;
    this.currentOverlayChange.emit(value);
  }
  get currentOverlay(): DrawingOverlay {
    return this._currentOverlay;
  }
  @Output() currentOverlayChange = new EventEmitter<DrawingOverlay>();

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
      this.canvasManager.removeOverlayImage(this.activeDrawing);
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

  clearOverlayImage() {
    this.canvasManager.removeOverlayImage();
  }

  setOverlayImage(overlay: DrawingOverlay) {
    this.canvasManager.setOverlayImage(overlay);
  }
}
