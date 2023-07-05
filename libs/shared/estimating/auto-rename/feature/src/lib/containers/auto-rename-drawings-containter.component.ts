import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable } from 'rxjs';

import { AutoRenameDrawingsContainerFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { SnapshotMode } from '@hcworkspace/shared/estimating/auto-rename/model';
import { TranslocoService } from '@ngneat/transloco';
import { map } from 'rxjs/operators';

@Component({
  selector: 'mep-auto-rename-drawings-container',
  templateUrl: './auto-rename-drawings-container.component.html',
  styleUrls: ['./auto-rename-drawings-container.component.scss'],
  providers: [AutoRenameDrawingsContainerFacade],
})
export class AutoRenameDrawingsContainerComponent implements OnInit, OnDestroy {
  isDrawingsSelectionPopupOpen$: Observable<boolean>;
  isSnapshotSelectionSnackbarOpen$: Observable<boolean>;
  snapshotSelectionSnackbarConfig$: Observable<any>;

  constructor(
    private autoRenameDrawingsContainerFacade: AutoRenameDrawingsContainerFacade,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.isDrawingsSelectionPopupOpen$ = this.autoRenameDrawingsContainerFacade.isDrawingsSelectionPopupOpen$;
    this.snapshotSelectionSnackbarConfig$ = this.autoRenameDrawingsContainerFacade.activeSnapshotMode$.pipe(
      map((activeSnapshotMode) =>
        activeSnapshotMode != null ? this.getSnapshotSelectionSnackbarConfig(activeSnapshotMode) : undefined
      )
    );
  }

  onSnapshotSelectionSnackbarCancelClicked() {
    this.autoRenameDrawingsContainerFacade.snapshotSelectionSnackbarCancelClicked();
  }

  private getSnapshotSelectionSnackbarConfig(activeSnapshotMode: SnapshotMode) {
    const snapshotSelectionSnackbarConfig = {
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
