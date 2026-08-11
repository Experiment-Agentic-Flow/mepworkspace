import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedEstimatingGraphicalTakeoffFeatureApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-export-overlay-popup',
  templateUrl: './export-overlay-popup.component.html',
  styleUrls: ['./export-overlay-popup.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ExportOverlayPopupComponent {
  @Input() overlays: DrawingOverlay[] = [];
  @Input() isOpen: boolean = false;

  @Output() closeClicked = new EventEmitter();

  selectedOverlays: Set<string> = new Set([]);
  exportInProgress = false;

  constructor(
    public sharedEstimatingGraphicalTakeoffFeatureApi: SharedEstimatingGraphicalTakeoffFeatureApi,
    private mepToastService: MepToastService,
    private translation: TranslocoService
  ) {}

  exportOverlays(drawingOverlays: DrawingOverlay[]): Promise<void> {
    return this.sharedEstimatingGraphicalTakeoffFeatureApi.exportOverlays(drawingOverlays);
  }

  onClickOverlay(overlay) {
    if (this.selectedOverlays.has(overlay.id)) {
      this.selectedOverlays.delete(overlay.id);
    } else {
      this.selectedOverlays.add(overlay.id);
    }
  }

  exportSelectedOverlays() {
    const selectedOverlays = this.overlays.filter((o) => this.selectedOverlays.has(o.id));
    const exportPromise = this.exportOverlays(selectedOverlays);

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
    this.mepToastService.error(
      this.translation.translate('sharedDrawingCompareFeature.exportOverlayPopup.exportErrorMessage'),
      'toastError',
      4000
    );
  }

  cancel() {
    this.closeClicked.emit();
    this.selectedOverlays = new Set([]);
  }
}
