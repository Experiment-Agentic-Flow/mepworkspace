import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { SetToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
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

  private readonly unsubscribe = new Subject();
  savedOverlays$: Observable<DrawingOverlay[]>;

  constructor(private stateService: StateService) {
    stateService.selectedEstimateId$.pipe(takeUntil(this.unsubscribe)).subscribe((estimateId) => {
      this.stateService.getDrawingOverlays(estimateId);
    });

    this.savedOverlays$ = combineLatest([stateService.drawingOverlays$, stateService.selectedDrawing$]).pipe(
      takeUntil(this.unsubscribe),
      map(([savedOverlays, selectedDrawing]) => {
        return savedOverlays.filter(
          (overlay) =>
            overlay.initialDrawingId === selectedDrawing.id || overlay.revisedDrawingId === selectedDrawing.id
        );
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
    this.stateService.deleteDrawingOverlay(e.id);
  }
}
