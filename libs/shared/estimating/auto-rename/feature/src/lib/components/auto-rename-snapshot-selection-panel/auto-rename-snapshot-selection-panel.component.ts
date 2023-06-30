import { Component } from '@angular/core';
import { AutoRenameSnapshotSelectionPanelFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-auto-rename-snapshot-selection-panel',
  templateUrl: './auto-rename-snapshot-selection-panel.component.html',
  styleUrls: ['./auto-rename-snapshot-selection-panel.component.scss'],
  providers: [AutoRenameSnapshotSelectionPanelFacade],
})
export class AutoRenameSnapshotSelectionPanelComponent {
  isOpen$: Observable<boolean>;
  isDrawingNameSnapshotAreaSelected$: Observable<boolean>;
  drawingNameSnapshotImageUrl$: Observable<string>;

  constructor(private autoRenameSnapshotSelectionPanelFacade: AutoRenameSnapshotSelectionPanelFacade) {}

  ngOnInit() {
    this.isOpen$ = this.autoRenameSnapshotSelectionPanelFacade.isOpen$;
    this.isDrawingNameSnapshotAreaSelected$ =
      this.autoRenameSnapshotSelectionPanelFacade.isDrawingNameSnapshotAreaSelected$;
    this.drawingNameSnapshotImageUrl$ = this.autoRenameSnapshotSelectionPanelFacade.drawingNameSnapshotImageUrl$;
  }

  onCancelButtonClicked() {
    this.closePanel();
  }

  onContinueButtonClicked() {
    this.autoRenameSnapshotSelectionPanelFacade.continueClicked();
  }

  onPanelClosedClicked() {
    this.closePanel();
  }

  onSelectDrawingNameSnapshotArea() {
    this.autoRenameSnapshotSelectionPanelFacade.drawingNameSnapshotAreaSelected();
  }

  onDrawingNameSnapshotEditSelectionClicked() {
    this.autoRenameSnapshotSelectionPanelFacade.drawingNameSnapshotEditSelectionClicked();
  }

  private closePanel() {
    this.autoRenameSnapshotSelectionPanelFacade.cancelClicked();
  }
}
