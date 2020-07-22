import { Component, OnInit, Output, EventEmitter, OnDestroy, Input, ViewChild } from '@angular/core';
import {
  DropdownItem,
  MoreKeys,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  SnackbarService,
  BsConfirmModalComponent,
  ConfirmModalData
} from '@hcworkspace/twine-libraries';
import { TranslocoService } from '@ngneat/transloco';
import {
  WbsTypeClients,
  SystemwbsesFacade,
  WbsTypeDto,
  EstimateItemService,
  JsonPatch
} from '@hcworkspace/twine-persist';
import { takeUntil, filter } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { Estimate } from '../../spreadsheet/data/Estimate';
import { Router } from '@angular/router';
import { Key } from '@grapecity/wijmo';

@Component({
  selector: 'hcworkspace-estimate-wbs',
  templateUrl: './estimate-wbs.component.html',
  styleUrls: ['./estimate-wbs.component.scss']
})
export class EstimateWbsComponent implements OnInit, OnDestroy {
  moreItems: DropdownItem[] = [];
  allEstimateWbsTypes: WbsTypeDto[];
  estimateWbsType: WbsTypeDto;
  wbsInUseEstimateId: string;

  @Input() estimate: Estimate;
  @Output() createPanelView = new EventEmitter();
  @ViewChild('wbsDeleteConfirmModal', { static: false }) wbsDeleteConfirmModal: BsConfirmModalComponent;
  @ViewChild('confirmDeleteModal', { static: false }) confirmDeleteModal: BsConfirmModalComponent;

  private unsubscribe = new Subject<void>();

  constructor(
    private translation: TranslocoService,
    private systemWbsesFacade: SystemwbsesFacade,
    // private estimateItemService: EstimateItemService,
    private readonly _snackbarService: SnackbarService,
    private router: Router
  ) {}

  ngOnInit() {
    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.loadMoreMenu();
    });

    this.translation.events$
      .pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.loadMoreMenu();
      });

    this.systemWbsesFacade.allSystemWbses$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
      if (data) {
        let estimateWbses = data.filter(wbs => wbs.clientId == this.estimate.id);
        this.allEstimateWbsTypes = estimateWbses.filter(wt => wt.wbsTypeClient == WbsTypeClients.estimate);
      }
    });

    this.systemWbsesFacade.deletedWbsType$.pipe(takeUntil(this.unsubscribe)).subscribe((id: string) => {
      if (id) {
        this.showSnackbar(
          this.translation.translate('libraries.systemLevelTables.snackBar.successfullyDeleted'),
          SnackbarEntryActionType.None
        );
      }

      this.systemWbsesFacade.clearDeletedWbsType();
    });
  }

  onOpenSidePanel() {
    if (this.createPanelView) {
      this.systemWbsesFacade.clearSelectedWbsTypes();
      this.createPanelView.emit();
    }
  }

  loadMoreMenu() {
    this.moreItems.clear();

    const moreMenuItems = new DropdownItem(this.translation.translate('delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreItems.push(moreMenuItems);
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  moreClicked(key: string, wbsType: WbsTypeDto) {
    if (key === MoreKeys.Delete) {
      this.checkWbsTypeIsInUse(wbsType);
    }
  }

  public showSnackbar(
    messageId: string,
    actionType: SnackbarEntryActionType,
    messageType = SnackbarEntryMessageType.Success
  ) {
    this._snackbarService.show('WBS Type', messageType, messageId, actionType);
  }

  navigateToWBSPage(id: string) {
    this.systemWbsesFacade.clearSelectedWbsTypes();
    this.router.navigate([`/wbs/${id}`]);
  }

  onKeyUpNavigateToWBSPage(event: KeyboardEvent, id: string) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.navigateToWBSPage(id);
    }
  }

  private checkWbsTypeIsInUse(wbsType: WbsTypeDto) {
    this.estimateWbsType = wbsType;
    const estimate = this.estimate;
    const wbsHierarchies = estimate.wbsHierarchies.getAll();
    const estimateItems = estimate.estimateItems.getAll();
    const wbsTypes = wbsHierarchies.firstOrDefault(wh => wh.id === wbsType.id).wbsTypes;
    let numberOfItems = 0;
    wbsTypes.forEach(wt => {
      wt.code = wt.code.split('#')[0];
      estimateItems.filter(ei => {
        const inUse = Object.keys(ei.workBreakDownIds).includes(wt.code);
        if (inUse) {
          this.wbsInUseEstimateId = ei.id;
          numberOfItems++;
        }
      });
    });

    if (numberOfItems > 0) {
      this.showWbsUpdateAndDeleteConfirmModal();
    } else {
      this.onPromptDelete();
    }
  }

  showWbsUpdateAndDeleteConfirmModal() {
    if (this.wbsDeleteConfirmModal) {
      const data = new ConfirmModalData();
      data.width = '500px';

      data.title = this.translation.translate('wbs.estimateWbs.deleteAndUpdateConfirmationTitle');
      data.paragraphs = [this.translation.translate('wbs.estimateWbs.deleteAndUpdateConfirmationDescription')];

      data.confirmText = this.translation.translate('delete');
      data.inputLabel = this.translation.translate('libraries.systemLevelTables.modalPopup.deleteText', {
        value: data.confirmText.toLowerCase()
      });

      data.cancelText = this.translation.translate('cancel');
      data.okText = this.translation.translate('delete');

      data.validatorBlur = (logic): boolean => {
        logic.value = logic.value.trim();
        return true;
      };

      this.wbsDeleteConfirmModal.init(data);
      this.wbsDeleteConfirmModal.show();
    }
  }

  wbsUpdateAndDeleteConfirmOk() {
    // let patch = new JsonPatch();
    // patch.replace('/workBreakDownIds', null);
    // if (patch.items.length > 0) {
    //   this.estimateItemService.update(this.wbsInUseEstimateId, patch).subscribe(
    //     data => {
    //       console.log('Estimate item update' + data.secondaryPayload);
    //     },
    //     error => console.log('Error updating WorkBreakDownIds', error)
    //   );
    // }
    alert('TODO: Update the takeoff item as unassigned');
    this.systemWbsesFacade.deleteWbsType(this.estimateWbsType.id);
  }

  wbsUpdateAndDeleteConfirmCancel() {
    // may be hide the modal?
  }

  onPromptDelete() {
    const data = new ConfirmModalData();
    data.width = '460px';

    data.title = this.translation.translate('wbs.estimateWbs.deletePromptTitle');
    data.paragraphs = [
      this.translation.translate('wbs.estimateWbs.deletePromptDescription', { name: this.estimateWbsType.name })
    ];
    data.cancelText = this.translation.translate('cancel');
    data.okText = this.translation.translate('ok');
    data.confirmText = '';

    this.confirmDeleteModal.init(data);
    this.confirmDeleteModal.show();
  }

  confirmDeleteOk() {
    this.systemWbsesFacade.deleteWbsType(this.estimateWbsType.id);
  }

  confirmDeleteCancel() {
    // may be hide the modal?
  }
}
