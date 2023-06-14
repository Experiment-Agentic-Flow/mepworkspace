import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { AutoRenameDrawingImageService } from '../../application-services/auto-rename-drawing-image.service';
import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';

@Component({
  selector: 'mep-drawing-auto-rename-side-panel',
  templateUrl: './auto-rename-drawing-side-panel.component.html',
  styleUrls: ['./auto-rename-drawing-side-panel.component.scss'],
})
export class DrawingAutoRenameSidePanelComponent {
  @Input() isOpen: boolean;
  @Input() isDrawingNameSnapshotSelected: boolean;
  @Input() set drawingNameSnapshotUpdated(data: { url: string; area: PatternSearchArea; rotation: number }) {
    if (!data) return;
    this.cropSnapshotImage(data.url, data.area, data.rotation);
  }

  @Output() drawingAutoRenamePanelCancelled = new EventEmitter();
  @Output() drawingNameSnapshotAreaSelected = new EventEmitter();

  @Output() continueClicked = new EventEmitter();
  @Output() cancelClicked = new EventEmitter();

  drawingNameSnapshotImageURL: string;

  constructor(private autoRenameDrawingImageService: AutoRenameDrawingImageService) {}

  onContinueButtonClicked() {
    this.continueClicked.emit();
  }

  onPanelClosedClicked() {
    this.closePanel();
  }

  onCancelButtonClicked() {
    this.closePanel();
  }

  onSelectDrawingNameSnapshotArea() {
    this.drawingNameSnapshotAreaSelected.emit();
  }

  private closePanel() {
    this.cleanUpSnapshotImages();
    this.isOpen = false;
    this.cancelClicked.emit();
  }

  private cropSnapshotImage(url: string, area: PatternSearchArea, rotation: number) {
    this.autoRenameDrawingImageService.getCroppedImageDataURLs([area], url, 0, rotation).then((item) => {
      this.drawingNameSnapshotImageURL = item[0];
    });
  }

  private cleanUpSnapshotImages() {
    this.drawingNameSnapshotImageURL = null;
  }
}
