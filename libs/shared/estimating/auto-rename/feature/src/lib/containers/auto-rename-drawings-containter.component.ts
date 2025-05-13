import { Component, effect, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AutoRenameDrawingsContainerFacade,
  AutoRenameSnapshotSelectionPanelFacade,
} from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { SnapshotMode } from '@hcworkspace/shared/estimating/auto-rename/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasToolSource, patternSearchToolName } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoService } from '@ngneat/transloco';
import { map } from 'rxjs/operators';

@Component({
  selector: 'mep-auto-rename-drawings-container',
  templateUrl: './auto-rename-drawings-container.component.html',
  styleUrls: ['./auto-rename-drawings-container.component.scss'],
  providers: [AutoRenameDrawingsContainerFacade, AutoRenameSnapshotSelectionPanelFacade],
  standalone: false,
})
export class AutoRenameDrawingsContainerComponent implements OnDestroy {
  readonly isDrawingsSelectionPopupOpen$ = this.autoRenameDrawingsContainerFacade.isDrawingsSelectionPopupOpen$;

  readonly snapshotSelectionSnackbarConfig$ = this.autoRenameDrawingsContainerFacade.activeSnapshotMode$.pipe(
    map((activeSnapshotMode) =>
      activeSnapshotMode != null ? this.getSnapshotSelectionSnackbarConfig(activeSnapshotMode) : undefined
    )
  );

  @ViewChild('rightCanvasPanelTemplate') rightCanvasPanelTemplate: TemplateRef<any>;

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
            this.sharedGraphicalTakeoffApi.setCanvasTool(
              {
                name: patternSearchToolName,
                source: CanvasToolSource.autoRenameDrawing,
              },
              false
            );
            break;
          }
          default: {
            this.sharedGraphicalTakeoffApi.cancelRun(false);
            break;
          }
        }
      });

    effect(
      () => {
        const autoRenameCanvasPanelId = 'autoRename';

        if (this.autoRenameDrawingsContainerFacade.isSnapshotSelectionPanelOpen() && this.rightCanvasPanelTemplate) {
          this.sharedGraphicalTakeoffApi.setRightCanvasPanel({
            id: autoRenameCanvasPanelId,
            title: this.translocoService.translate('sharedAutoRenameFeature.autoRenameSnapshotSelectionPanel.title'),
            templateRef: this.rightCanvasPanelTemplate,
            onClose: () => {
              if (this.autoRenameDrawingsContainerFacade.isSnapshotSelectionPanelOpen()) {
                this.autoRenameDrawingsContainerFacade.snapshotSelectionPanelClosed();
              }
            },
          });
        } else {
          this.sharedGraphicalTakeoffApi.closeRightCanvasPanel(autoRenameCanvasPanelId);
        }
      },
      { allowSignalWrites: true }
    );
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
