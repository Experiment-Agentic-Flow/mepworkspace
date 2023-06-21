import { Component, EventEmitter, Input, OnDestroy, Output, SimpleChanges } from '@angular/core';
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
  @Input() drawingNameSnapshotData;

  @Output() drawingAutoRenamePanelCancelled = new EventEmitter();
  @Output() drawingNameSnapshotAreaSelected = new EventEmitter();

  @Output() continueClicked = new EventEmitter();
  @Output() cancelClicked = new EventEmitter();

  drawingNameSnapshotImageURL: string;

  constructor(private autoRenameDrawingImageService: AutoRenameDrawingImageService) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes.drawingNameSnapshotData) {
      this.cropSnapshotImage(changes.drawingNameSnapshotData.currentValue);
    }
  }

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

  private async cropSnapshotImage(data: { url: string; area: PatternSearchArea; rotation: number }) {
    if (!data) {
      this.cleanUpSnapshotImages();
    } else {
      const dataUrls = await this.autoRenameDrawingImageService.getCroppedImageDataURLs(
        [data.area],
        data.url,
        0,
        data.rotation
      );
      if (dataUrls.length === 1) {
        this.drawingNameSnapshotImageURL = dataUrls[0];
      }
    }
  }

  private cleanUpSnapshotImages() {
    this.drawingNameSnapshotImageURL = null;
    this.isDrawingNameSnapshotSelected = false;
  }
}
