import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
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
  @Output() showOverlayClicked = new EventEmitter<{ show: boolean; overlayId: string }>();
  @Output() currentOverlayChange = new EventEmitter<DrawingOverlay>();

  private readonly unsubscribe = new Subject();

  currentOverlay: DrawingOverlay = null;
  savedOverlays$: Observable<DrawingOverlay[]>;
  savedOverlays: DrawingOverlay[];
  activeDrawing: Drawing;

  constructor(private stateService: StateService, private canvasManager: CanvasManager) {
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

  onPanelClosed() {
    this.drawingComparePanelCancelled.emit();
  }

  onCompareDrawingsButtonClicked() {
    this.compareDrawingClicked.emit();
  }

  onDeleteClicked(e) {
    if (this.currentOverlay?.id === e.id) {
      this.currentOverlay = null;
      this.setCurrentOverlay(null);
    }
    this.stateService.deleteDrawingOverlay(e.id);
  }

  onShowOverlayClicked(e) {
    const overlay = e.show === true ? this.savedOverlays.find((x) => x.id === e.overlayId) : null;
    this.setCurrentOverlay(overlay ? overlay : null);
  }

  setCurrentOverlay(drawingOverlay: DrawingOverlay) {
    console.log('setCurrentOverlay()  drawingOverlay = ', drawingOverlay); //!MW!
    if (!drawingOverlay) {
      this.canvasManager.removeOverlayImage(this.activeDrawing);
    } else {
      this.canvasManager.setOverlayImage(drawingOverlay, this.activeDrawing.id);
    }
    this.currentOverlay = drawingOverlay;
    this.currentOverlayChange.emit(drawingOverlay);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
