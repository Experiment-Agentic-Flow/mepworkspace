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

  private unsubscribe$ = new Subject();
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

  exportOverlay() {
    const selectedOverlay = this.overlays.find(o => o.id === [...this.selectedOverlays][0]);
    this.stateService.downloadDrawingOverlay(selectedOverlay);
  }

  cancel() {
    this.closeClicked.emit();
    this.selectedOverlays = new Set([]);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
