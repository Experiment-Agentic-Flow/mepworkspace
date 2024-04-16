import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable } from 'rxjs';

import { AutoRenameDrawingsContainerFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { SnapshotMode } from '@hcworkspace/shared/estimating/auto-rename/model';
import { TranslocoService } from '@ngneat/transloco';
import { map } from 'rxjs/operators';
import { SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-auto-rename-drawings-container',
  templateUrl: './auto-rename-drawings-container.component.html',
  styleUrls: ['./auto-rename-drawings-container.component.scss'],
  providers: [AutoRenameDrawingsContainerFacade],
})
export class AutoRenameDrawingsContainerComponent implements OnDestroy {
  readonly isDrawingsSelectionPopupOpen$ = this.autoRenameDrawingsContainerFacade.isDrawingsSelectionPopupOpen$;

  readonly snapshotSelectionSnackbarConfig$ = this.autoRenameDrawingsContainerFacade.activeSnapshotMode$.pipe(
    map((activeSnapshotMode) =>
      activeSnapshotMode != null ? this.getSnapshotSelectionSnackbarConfig(activeSnapshotMode) : undefined
    )
  );

  constructor(
    private autoRenameDrawingsContainerFacade: AutoRenameDrawingsContainerFacade,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private translocoService: TranslocoService
  ) {
    this.autoRenameDrawingsContainerFacade.activeSnapshotMode$
      .pipe(takeUntilDestroyed())
      .subscribe((activeSnapshotMode) => {
        switch (activeSnapshotMode) {
          case SnapshotMode.DrawingName:
          case SnapshotMode.SheetNumber: {
            this.sharedGraphicalTakeoffApi.activateAutoRenameDrawingTool();
            break;
          }
          default: {
            this.sharedGraphicalTakeoffApi.resetActiveTool();
            break;
          }
        }
      });
  }

  onSnapshotSelectionSnackbarCancelClicked() {
    this.autoRenameDrawingsContainerFacade.snapshotSelectionSnackbarCancelClicked();
  }

  private getSnapshotSelectionSnackbarConfig(activeSnapshotMode: SnapshotMode) {
    const snapshotSelectionSnackbarConfig: SnackbarConfig = {
      id: 'AutoRenameSnapshotSelection',
      content: this.translocoService.translate(
        `sharedAutoRenameFeature.selectSnapshot.toast.${
          activeSnapshotMode === SnapshotMode.DrawingName ? 'drawingNameContent' : 'sheetNumberContent'
        }`
      ),
      type: 'snack-info',
      cancelBtnText: this.translocoService.translate('sharedAutoRenameFeature.selectSnapshot.toast.cancelButton'),
    };

    return snapshotSelectionSnackbarConfig;
  }

  ngOnDestroy(): void {
    this.autoRenameDrawingsContainerFacade.destroyed();
  }
}
