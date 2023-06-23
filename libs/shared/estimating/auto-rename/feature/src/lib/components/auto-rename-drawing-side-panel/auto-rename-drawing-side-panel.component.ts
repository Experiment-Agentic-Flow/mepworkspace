import { Component, EventEmitter, Output } from '@angular/core';
import {
  AutoRenameDrawingsSelectionFacade,
  AutoRenameSnapshotSelectionFacade,
} from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-drawing-auto-rename-side-panel',
  templateUrl: './auto-rename-drawing-side-panel.component.html',
  styleUrls: ['./auto-rename-drawing-side-panel.component.scss'],
})
export class DrawingAutoRenameSidePanelComponent {
  isPanelOpen$: Observable<boolean>;
  isDrawingNameSnapshotAreaSelected$: Observable<boolean>;
  drawingNameSnapshotImageUrl$: Observable<string>;

  constructor(private autoRenameSnapshotSelectionFacade: AutoRenameSnapshotSelectionFacade) {}

  ngOnInit() {
    this.isPanelOpen$ = this.autoRenameSnapshotSelectionFacade.isPanelOpen$;
    this.isDrawingNameSnapshotAreaSelected$ = this.autoRenameSnapshotSelectionFacade.isDrawingNameSnapshotAreaSelected$;
    this.drawingNameSnapshotImageUrl$ = this.autoRenameSnapshotSelectionFacade.drawingNameSnapshotImageUrl$;
  }

  onCancelButtonClicked() {
    this.closePanel();
  }

  onContinueButtonClicked() {
    this.autoRenameSnapshotSelectionFacade.continueClicked();
  }

  onPanelClosedClicked() {
    this.closePanel();
  }

  onSelectDrawingNameSnapshotArea() {
    this.autoRenameSnapshotSelectionFacade.drawingNameSnapshotAreaSelected();
  }

  private closePanel() {
    this.autoRenameSnapshotSelectionFacade.cancelClicked();
  }
}
