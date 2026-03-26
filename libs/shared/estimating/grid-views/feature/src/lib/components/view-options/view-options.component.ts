import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { NgClass } from '@angular/common';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoModule, TranslocoService, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { GridViewsFacade } from '@hcworkspace/shared/estimating/grid-views/data-access';
import { StateService } from '../../application-services/state.service';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { DxMenuModule, DxButtonModule } from 'devextreme-angular';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'mep-view-options',
  templateUrl: './view-options.component.html',
  styleUrls: ['./view-options.component.scss'],
  standalone: true,
  imports: [NgClass, DxMenuModule, DxButtonModule, TranslocoModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class ViewOptionsComponent implements OnInit, OnDestroy {
  optionsIds = {
    viewOptions: 'view-options',
    saveChanges: 'save-changes',
    saveAs: 'save-as',
    discardChanges: 'discard-changes',
    deleteView: 'delete-view',
  };
  disableSaveAndDiscard: boolean = true;
  disableMenuItem: boolean = true;
  menuItemsShown = false;
  private unsubscribe$ = new Subject<void>();
  currentView: View;

  @Output() discardViewChanges = new EventEmitter();
  @Output() saveViewChanges = new EventEmitter();
  @Input() disabled = false;

  constructor(
    private stateService: StateService,
    private mepGridViewsFacade: GridViewsFacade,
    private dialogService: MepDialogService,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {}

  ngOnInit(): void {
    this.stateService.isGridEdited$.pipe(takeUntil(this.unsubscribe$)).subscribe((isGridEdited) => {
      this.disableSaveAndDiscard = !isGridEdited;
    });

    this.mepGridViewsFacade.selectedView$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((selectedView) => !!selectedView)
      )
      .subscribe((selectedView) => {
        this.currentView = selectedView;
      });

    this.mepGridViewsFacade.deleteMepGridViewSuccessEvent$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((deletedView) => !!deletedView)
      )
      .subscribe((deletedView) => {
        this.stateService.setGridEdited(false);

        const message = this.translocoService.translate('gridViewsFeature.deleteDialog.viewDeleted', {
          viewName: deletedView.name,
        });
        this.toastService.success(message);
      });

    this.mepGridViewsFacade.saveMepGridViewSuccessEvent$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((view) => !view.isDefaultView)
      )
      .subscribe((createdView) => {
        const message = this.translocoService.translate('gridViewsFeature.createView.successMessage', {
          viewName: createdView.name,
        });
        this.toastService.success(message);
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onItemClick(event: any) {
    if (event.itemData.id === this.optionsIds.saveAs) {
      this.mepGridViewsFacade.showCreateViewDialog(true);
    } else if (event.itemData.id === this.optionsIds.discardChanges) {
      this.showDiscardConfirmationPopup();
    } else if (event.itemData.id === this.optionsIds.saveChanges) {
      this.saveViewChanges.emit();
    } else if (event.itemData.id === this.optionsIds.deleteView) {
      this.showDeleteViewConfirmationPopup();
    }
  }

  onSubmenuShown() {
    this.menuItemsShown = true;
  }

  onSubmenuHidden() {
    this.menuItemsShown = false;
  }

  showDiscardConfirmationPopup() {
    const confirmDialog = this.dialogService.customDialog({
      isCloseDisabled: true,
      dialogHeight: '174px',
      dialogMinHeight: '120px',
      dialogWidth: '448px',
      title: this.translocoService.translate('gridViewsFeature.discardDialog.discardChanges'),
      message: this.translocoService.translate('gridViewsFeature.discardDialog.alertMessage', {
        viewName: this.currentView.name,
      }),
      primaryButtonText: this.translocoService.translate(`gridViewsFeature.discardDialog.discardChanges`),
      secondaryButtonText: this.translocoService.translate(`gridViewsFeature.discardDialog.cancel`),
    });

    confirmDialog.afterClosed$.subscribe((confirmed) => {
      if (confirmed) {
        this.stateService.setGridEdited(false);
        this.discardViewChanges.emit();
      }
    });
  }

  showDeleteViewConfirmationPopup() {
    const confirmDialog = this.dialogService.customDialog({
      isCloseDisabled: true,
      dialogHeight: '174px',
      dialogMinHeight: '120px',
      dialogWidth: '420px',
      title: this.translocoService.translate('gridViewsFeature.deleteDialog.deleteView'),
      message: this.translocoService.translate('gridViewsFeature.deleteDialog.alertMessage', {
        viewName: this.currentView.name,
      }),
      primaryButtonText: this.translocoService.translate(`gridViewsFeature.deleteDialog.deleteView`),
      secondaryButtonText: this.translocoService.translate(`gridViewsFeature.deleteDialog.cancel`),
    });

    confirmDialog.afterClosed$.subscribe((confirmed) => {
      if (confirmed) {
        this.mepGridViewsFacade.deleteMepGridView(this.currentView.id);
      }
    });
  }
}
