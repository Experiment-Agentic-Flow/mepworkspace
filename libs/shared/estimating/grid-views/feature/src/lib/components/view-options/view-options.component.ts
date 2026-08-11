import {
  Component,
  computed,
  EventEmitter,
  inject,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ChangeDetectionStrategy,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoModule, TranslocoService, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { GridViewsFacade } from '@hcworkspace/shared/estimating/grid-views/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { DxMenuModule, DxButtonModule } from 'devextreme-angular';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'mep-view-options',
  templateUrl: './view-options.component.html',
  styleUrls: ['./view-options.component.scss'],
  standalone: true,
  imports: [NgClass, DxMenuModule, DxButtonModule, TranslocoModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class ViewOptionsComponent implements OnInit, OnDestroy {
  @Input() gridId?: string;
  optionsIds = {
    viewOptions: 'view-options',
    saveChanges: 'save-changes',
    saveAs: 'save-as',
    discardChanges: 'discard-changes',
    deleteView: 'delete-view',
  };
  readonly disableSaveAndDiscard = computed(() => !this.gridViewsFacade.isGridEdited());
  disableMenuItem: boolean = true;
  menuItemsShown = false;
  private unsubscribe$ = new Subject<void>();
  currentView: View;

  @Output() discardViewChanges = new EventEmitter();
  @Output() saveViewChanges = new EventEmitter();
  @Input() disabled = false;

  private readonly gridViewsFacade = inject(GridViewsFacade);
  private readonly dialogService = inject(MepDialogService);
  private readonly translocoService = inject(TranslocoService);
  private readonly toastService = inject(MepToastService);

  ngOnInit(): void {
    this.gridViewsFacade
      .selectedView$(this.gridId)
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((selectedView) => !!selectedView)
      )
      .subscribe((selectedView) => {
        this.currentView = selectedView;
      });

    this.gridViewsFacade
      .deleteGridViewSuccessEvent$(this.gridId)
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((deletedView) => !!deletedView)
      )
      .subscribe((deletedView) => {
        this.gridViewsFacade.setGridEdited(false);

        const message = this.translocoService.translate('gridViewsFeature.deleteDialog.viewDeleted', {
          viewName: deletedView.name,
        });
        this.toastService.success(message);
      });

    this.gridViewsFacade
      .saveGridViewSuccessEvent$(this.gridId)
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

    this.gridViewsFacade
      .gridViewSaveFailureEvent$(this.gridId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.toastService.error(this.translocoService.translate('gridViewsFeature.views.saveChangesFailureToast'));
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onItemClick(event: any) {
    const itemId = event.itemData.linkAttr?.['data-id'];
    if (itemId === this.optionsIds.saveAs) {
      this.gridViewsFacade.showCreateViewDialog(true);
    } else if (itemId === this.optionsIds.discardChanges) {
      this.showDiscardConfirmationPopup();
    } else if (itemId === this.optionsIds.saveChanges) {
      this.saveViewChanges.emit();
    } else if (itemId === this.optionsIds.deleteView) {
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
        this.gridViewsFacade.setGridEdited(false);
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
        this.gridViewsFacade.deleteGridView(this.currentView.id, this.gridId);
      }
    });
  }
}
