import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-drawing-compare-side-panel',
  templateUrl: './compare-drawing-side-panel.component.html',
  styleUrls: ['./compare-drawing-side-panel.component.scss'],
})
export class DrawingCompareSidePanelComponent implements OnInit, OnDestroy {
  @Input() isOpen: boolean;

  @Output() drawingComparePanelCancelled = new EventEmitter();
  @Output() compareDrawingClicked = new EventEmitter();
  @Output() showOverlayClicked = new EventEmitter<{
    show: boolean,
    overlayId: string
  }>();

  private readonly unsubscribe = new Subject();
  savedOverlays: DrawingOverlay[] = [];

  constructor(
    private stateService: StateService,
    private canvasManager: CanvasManager
  ) {
    stateService.selectedEstimateId$.pipe(takeUntil(this.unsubscribe)).subscribe((estimateId) => {
      this.stateService.getDrawingOverlays(estimateId);
    });

    stateService.drawingOverlays$.pipe(takeUntil(this.unsubscribe)).subscribe((overlays) => {
      this.savedOverlays = overlays || [];
    });
  }

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  onPanelClosed() {
    this.drawingComparePanelCancelled.emit();
  }

  onCompareDrawingsButtonClicked() {
    this.compareDrawingClicked.emit();
  }

  onShowOverlayClicked(e){
    const overlay = this.savedOverlays.find(x => x.id === e.overlayId)
    if (overlay && e.show === true){
      this.canvasManager.setOverlayImage(overlay);
    }
    else{
      this.canvasManager.removeOverlayImage();
    }
  }
}
