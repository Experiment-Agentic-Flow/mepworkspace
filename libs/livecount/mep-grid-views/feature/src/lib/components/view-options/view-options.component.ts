import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService } from '@jsverse/transloco';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { StateService } from '../../application-services/state.service';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Component({
  selector: 'mep-view-options',
  templateUrl: './view-options.component.html',
  styleUrls: ['./view-options.component.scss'],
  standalone: false
})
export class ViewOptionsComponent implements OnInit, OnDestroy {
  optionsIds = { viewOptions: 'view-options', saveChanges: 'save-changes',saveAs: 'save-as', discardChanges: "discard-changes",deleteView: 'delete-view' };
  disableSaveAndDiscard: boolean = true;
  disableMenuItem: boolean = true;
  menuItemsShown = false;
  private unsubscribe$ = new Subject<void>();
  currentView: View;
  viewSettingsGroupKey: string;

  @Output() discardViewChanges = new EventEmitter();
  @Output() saveViewChanges = new EventEmitter();

  constructor( private stateService: StateService,
    private mepGridViewsFacade: MepGridViewsFacade,
    private dialogService: MepDialogService,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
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

      this.stateService.viewSettingsGroupKey$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((viewSettingsGroupKey) => !!viewSettingsGroupKey)
      )
      .subscribe((viewSettingsGroupKey) => {
        this.viewSettingsGroupKey = viewSettingsGroupKey;
      });

      this.mepGridViewsFacade.deleteMepGridViewSuccessEvent$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((deletedView) => !!deletedView)
      )
      .subscribe((deletedView) => {
        this.stateService.setGridEdited(false);

        const message = this.translocoService.translate('mepGridViewsFeature.deleteDialog.viewDeleted', {
          viewName: deletedView.name,
        });
        this.toastService.success(message);
      });

      this.mepGridViewsFacade.saveMepGridViewSuccessEvent$.pipe(
        takeUntil(this.unsubscribe$),
        filter(view => !view.isDefaultView)
      ).subscribe((createdView) => {
        const message = this.translocoService.translate('mepGridViewsFeature.createView.successMessage', {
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
    }
    else if(event.itemData.id === this.optionsIds.discardChanges){
      this.showDiscardConfirmationPopup();
    }
    else if(event.itemData.id === this.optionsIds.saveChanges){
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

  showDiscardConfirmationPopup(){
    const confirmDialog = this.dialogService.customDialog({
      isCloseDisabled: true,
      dialogHeight: '174px',
      dialogMinHeight: '120px',
      dialogWidth: '448px'        ,
      title: this.translocoService.translate('mepGridViewsFeature.discardDialog.discardChanges'),
      message: this.translocoService.translate('mepGridViewsFeature.discardDialog.alertMessage', { viewName: this.currentView.name }),
      primaryButtonText: this.translocoService.translate(
        `mepGridViewsFeature.discardDialog.discardChanges`
      ),
      secondaryButtonText: this.translocoService.translate(
        `mepGridViewsFeature.discardDialog.cancel`
      ),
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
      title: this.translocoService.translate('mepGridViewsFeature.deleteDialog.deleteView'),
      message: this.translocoService.translate('mepGridViewsFeature.deleteDialog.alertMessage', {
        viewName: this.currentView.name,
      }),
      primaryButtonText: this.translocoService.translate(`mepGridViewsFeature.deleteDialog.deleteView`),
      secondaryButtonText: this.translocoService.translate(`mepGridViewsFeature.deleteDialog.cancel`),
    });

    confirmDialog.afterClosed$.subscribe((confirmed) => {
      if (confirmed) {
        this.mepGridViewsFacade.deleteMepGridView(this.viewSettingsGroupKey, this.currentView.id);
      }
    });
  }
}
