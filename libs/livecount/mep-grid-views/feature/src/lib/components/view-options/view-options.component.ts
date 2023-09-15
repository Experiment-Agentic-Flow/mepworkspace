import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { StateService } from '../../../../../../quantity-takeoff/feature/src/lib/application-services/state.service';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { MepDialogService, defaultDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService } from '@ngneat/transloco';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';

@Component({
  selector: 'mep-view-options',
  templateUrl: './view-options.component.html',
  styleUrls: ['./view-options.component.scss'],
})
export class ViewOptionsComponent implements OnInit, OnDestroy {
  optionsIds = { viewOptions: 'view-options', saveAs: 'save-as', discardChanges: "discard-changes",deleteView: 'delete-view' };
  isEdited: boolean = true;
  disableMenuItem: boolean = true;
  menuItemsShown = false;
  private unsubscribe$ = new Subject();
  currentView: View;

  @Output() discardViewChanges = new EventEmitter();

  constructor(private stateService: StateService, 
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private dialogService: MepDialogService,
    private translocoService: TranslocoService,
    ) {}

  ngOnInit(): void {
    this.quantityTakeoffManagerFacade.isGridEdited$.pipe(takeUntil(this.unsubscribe$)).subscribe((isGridEdited) => {
      this.isEdited = isGridEdited;
    });

    this.stateService.selectedView$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((selectedView) => !!selectedView)
      )
      .subscribe((selectedView) => {
        this.currentView = selectedView;
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onItemClick(event: any) {
    if (event.itemData.id === this.optionsIds.saveAs) {
      this.stateService.showCreateViewDialog(true);
    }
    else if(event.itemData.id === this.optionsIds.discardChanges){
      this.showDiscardConfirmationPopup();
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
       this.discardViewChangesConfirmed();
      }
    });
  }

  discardViewChangesConfirmed(){
    this.quantityTakeoffManagerFacade.setGridEdited(false);
    this.discardViewChanges.emit();
  }
}
