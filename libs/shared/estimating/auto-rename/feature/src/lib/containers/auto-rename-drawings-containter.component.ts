import { Component, EventEmitter, Output } from '@angular/core';
import {
  AutoRenameDrawingsSelectionFacade,
  AutoRenameSnapshotSelectionFacade,
} from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-auto-rename-drawings-container',
  templateUrl: './auto-rename-drawings-container.component.html',
  styleUrls: ['./auto-rename-drawings-container.component.scss'],
})
export class AutoRenameDrawingsContainerComponent {
  @Output() drawingNameSnapshotAreaSelected = new EventEmitter();
  @Output() snapshotSelectionPanelCancelled = new EventEmitter();

  isDrawingsSelectionPopupOpen$: Observable<boolean>;

  private unsubscribe = new Subject();

  constructor(
    private autoRenameSnapshotSelectionFacade: AutoRenameSnapshotSelectionFacade,
    private autoRenameDrawingsSelectionFacade: AutoRenameDrawingsSelectionFacade
  ) {}

  ngOnInit() {
    this.isDrawingsSelectionPopupOpen$ = this.autoRenameDrawingsSelectionFacade.isPopupOpen$;
    this.autoRenameSnapshotSelectionFacade.drawingNameSnapshotAreaSelected$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.drawingNameSnapshotAreaSelected.emit();
      });

    this.autoRenameSnapshotSelectionFacade.panelCancelClicked$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.snapshotSelectionPanelCancelled.emit();
    });
  }

  onDrawingsSelectionCancelled() {
    this.autoRenameDrawingsSelectionFacade.popupCancelled();
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
