import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { ExportService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';

@Component({
  selector: 'mep-export-overlay-popup',
  templateUrl: './export-overlay-popup.component.html',
  styleUrls: ['./export-overlay-popup.component.scss'],
})
export class ExportOverlayPopupComponent {
  @Input() overlays: DrawingOverlay[];
  @Input() isOpen: boolean;

  @Output() closeClicked = new EventEmitter();

  selectedOverlays: Set<string> = new Set([]);
  exportInProgress = false;

  constructor(private exportService: ExportService) {}

  onClickOverlay(overlay) {
    if (this.selectedOverlays.has(overlay.id)) {
      this.selectedOverlays.delete(overlay.id);
    } else {
      this.selectedOverlays.add(overlay.id);
    }
  }

  exportSelectedOverlays() {
    const selectedOverlays = this.overlays.filter((o) => this.selectedOverlays.has(o.id));

    const exportPromise =
      selectedOverlays.length === 1
        ? this.exportService.exportOverlay(selectedOverlays[0])
        : this.exportService.exportMultipleOverlays(selectedOverlays);

    this.exportInProgress = true;
    exportPromise
      .catch((err) => {
        this.exportPromiseError(err);
      })
      .then(() => {
        this.exportInProgress = false;
      });
  }

  exportPromiseError(err) {
    console.error(err);
  }

  cancel() {
    this.closeClicked.emit();
    this.selectedOverlays = new Set([]);
  }
}
