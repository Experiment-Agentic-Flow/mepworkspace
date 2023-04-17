import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { StateService } from '../../application-services/state.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-export-overlay-popup',
  templateUrl: './export-overlay-popup.component.html',
  styleUrls: ['./export-overlay-popup.component.scss'],
})
export class ExportOverlayPopupComponent implements OnInit, OnDestroy {
  @Input() overlays: DrawingOverlay[];
  @Input() isOpen: boolean;

  @Output() closeClicked = new EventEmitter();

  unsubscribe$ = new Subject();
  selectedOverlays: Set<string> = new Set([]);
  exportInProgress = false;


  constructor(private stateService: StateService) {}

  ngOnInit(): void {
    this.stateService.isDownloadDrawingOverlayInProgress$
    .pipe(takeUntil(this.unsubscribe$))
    .subscribe((inProgress) => {
      this.exportInProgress = inProgress;
    });
  }

  onClickOverlay(overlay) {
    if (this.selectedOverlays.has(overlay.id)) {
      this.selectedOverlays.delete(overlay.id);
    } else {
      this.selectedOverlays.add(overlay.id);
    }
  }

  exportSelectedOverlays() {
    const selectedOverlays = this.overlays.filter(o => this.selectedOverlays.has(o.id));
    if(selectedOverlays.length === 1) {
      this.stateService.downloadDrawingOverlay(selectedOverlays[0]);
    }
    else {
      this.stateService.downloadMultipleDrawingOverlays(selectedOverlays)
    }
  }

  cancel() {
    this.closeClicked.emit();
    this.selectedOverlays = new Set([]);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
