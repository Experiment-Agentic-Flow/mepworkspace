import { Component } from '@angular/core';
import { AutoRenameSnapshotSelectionPanelFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'mep-auto-rename-snapshot-selection-panel',
  templateUrl: './auto-rename-snapshot-selection-panel.component.html',
  styleUrls: ['./auto-rename-snapshot-selection-panel.component.scss'],
  providers: [AutoRenameSnapshotSelectionPanelFacade],
})
export class AutoRenameSnapshotSelectionPanelComponent {
  drawingNameSnapshotImageUrl$: Observable<string>;
  isOpen$: Observable<boolean>;
  isDrawingNameSnapshotAreaSelected$: Observable<boolean>;
  isSheetNumberSnapshotAreaSelected$: Observable<boolean>;
  sheetNumberSnapshotImageUrl$: Observable<string>;
  isDrawingSelectionDisabled$: Observable<boolean>;

  constructor(private autoRenameSnapshotSelectionPanelFacade: AutoRenameSnapshotSelectionPanelFacade) {}

  ngOnInit() {
    this.drawingNameSnapshotImageUrl$ = this.autoRenameSnapshotSelectionPanelFacade.drawingNameSnapshotImageUrl$;
    this.isOpen$ = this.autoRenameSnapshotSelectionPanelFacade.isOpen$;
    this.isDrawingNameSnapshotAreaSelected$ =
      this.autoRenameSnapshotSelectionPanelFacade.isDrawingNameSnapshotAreaSelected$;
    this.isSheetNumberSnapshotAreaSelected$ =
      this.autoRenameSnapshotSelectionPanelFacade.isSheetNumberSnapshotAreaSelected$;
    this.sheetNumberSnapshotImageUrl$ = this.autoRenameSnapshotSelectionPanelFacade.sheetNumberSnapshotImageUrl$;

    this.isDrawingSelectionDisabled$ = combineLatest([
      this.autoRenameSnapshotSelectionPanelFacade.drawingNameSnapshotImageUrl$,
      this.autoRenameSnapshotSelectionPanelFacade.sheetNumberSnapshotImageUrl$,
    ]).pipe(
      map(([drawingNameSnapshotImageUrl, sheetNumberSnapshotImageUrl]) => {
        return !drawingNameSnapshotImageUrl || !sheetNumberSnapshotImageUrl;
      })
    );
  }

  onDrawingNameSnapshotEditSelectionClicked() {
    this.autoRenameSnapshotSelectionPanelFacade.drawingNameSnapshotEditSelectionClicked();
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

  onSelectSheetNumberSnapshotArea() {
    this.autoRenameSnapshotSelectionPanelFacade.sheetNumberSnapshotAreaSelected();
  }

  onSheetNumberSnapshotEditSelectionClicked() {
    this.autoRenameSnapshotSelectionPanelFacade.sheetNumberSnapshotEditSelectionClicked();
  }

  private closePanel() {
    this.autoRenameSnapshotSelectionPanelFacade.cancelClicked();
  }
}
