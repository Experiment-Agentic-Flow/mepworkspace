import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { DropdownItem } from '../../../common/BaseDropdown';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { CostLibrariesFacade, CostLibraryDto, SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { SnackbarService } from '../../../common/snackbar/SnackbarService';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from '../../../common/snackbar/SnackbarEntry';
import { Router } from '@angular/router';
import { Key } from '@grapecity/wijmo';
import { ConfirmModalData, BsConfirmModalComponent } from '../../../common/modals/bs-confirm-modal.component';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';

@Component({
  selector: 'hcworkspace-viewcostlibraries',
  templateUrl: './viewcostlibraries.component.html',
  styleUrls: ['./viewcostlibraries.component.scss']
})
export class ViewCostLibrariesComponent implements OnInit, OnDestroy {
  @ViewChild('costLibraryDeleteConfirmModal', { static: false }) costLibraryDeleteConfirmModal: BsConfirmModalComponent;

  costLibrary: CostLibraryDto;
  newCostLibraries$;
  moreMenuItems: DropdownItem[] = [];
  costLibraryCollection: CostLibraryDto[];
  public name: TextInputLogic;
  deleteCostLibraryDto: CostLibraryDto;
  private unsubscribe = new Subject<void>();

  constructor(private costLibraryFacade: CostLibrariesFacade,
    private readonly _snackbarService: SnackbarService,
    private readonly router: Router,
    private systemWbsesFacade: SystemwbsesFacade,
    private translation: TranslocoService) {
    this.name = new TextInputLogic();
  }

  ngOnInit() {
    this.newCostLibraries$ = this.costLibraryFacade.allCostlibraries$;

    this.systemWbsesFacade.isSystemWbsesLoaded$.subscribe(result => {
      if (result) {
        this.costLibraryFacade.loadAll();
      }
    });
    this.costLibraryFacade.allCostlibraries$.subscribe(results => {
      var data = <CostLibraryDto[]>results;
      this.costLibraryCollection = data.sort((a, b) => {
        return a === b ? 0 : a < b ? -1 : 1;
      });
    });

    this.translation.langChanges$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.loadMoreMenu();
      });

    this.translation.events$.pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.loadMoreMenu();
      });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  loadMoreMenu() {
    this.moreMenuItems.clear();

    let onlineItem = new DropdownItem(this.translation.translate('libraries.costLibraries.view.moreButton.enableSharing'));
    onlineItem.key = VclMoreKeys.statusOnline;
    this.moreMenuItems.push(onlineItem);

    let offlineItem = new DropdownItem(this.translation.translate('libraries.costLibraries.view.moreButton.disableSharing'));
    offlineItem.key = VclMoreKeys.statusOffline;
    this.moreMenuItems.push(offlineItem);

    let deleteItem = new DropdownItem(this.translation.translate('delete'));
    deleteItem.key = MoreKeys.Delete;
    this.moreMenuItems.push(deleteItem);
  }

  getMoreItems(costLibrary: CostLibraryDto): DropdownItem[] {
    const available: DropdownItem[] = [];
    if (costLibrary.isOnline) {
      const offline = this.moreMenuItems.firstOrDefault(mmi => mmi.key === VclMoreKeys.statusOffline);
      available.push(offline)
    } else {
      const online = this.moreMenuItems.firstOrDefault(mmi => mmi.key === VclMoreKeys.statusOnline);
      available.push(online)
    }

    const deleteItem = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Delete);
    available.push(deleteItem)

    return available;
  }

  moreClicked(key: string, costLibrary: CostLibraryDto) {
    if (key == 'delete') {
      this.showDeletePopup(costLibrary);
    }
    if (key == VclMoreKeys.statusOnline || key == VclMoreKeys.statusOffline) {
      costLibrary.isOnline = !costLibrary.isOnline;
      var cdto = { "id": costLibrary.id, "IsOnline": costLibrary.isOnline };
      const patch = new JsonPatch();
      patch.replace("isOnline", cdto.IsOnline);
      this.costLibraryFacade.updateCostLibrary(cdto.id, patch);

      if (costLibrary.isOnline) {
        this.showSnackbar(this.translation.translate('libraries.costLibraries.view.snackBar.successfullySetToOnline'), SnackbarEntryActionType.None, undefined);
      }
      if (!costLibrary.isOnline) {
        this.showSnackbar(this.translation.translate('libraries.costLibraries.view.snackBar.successfullySetToOffline'), SnackbarEntryActionType.None, undefined);
      }
    }
  }

  //To display popup
  showDeletePopup(costLibrary: CostLibraryDto) {
    this.deleteCostLibraryDto = costLibrary;
    this.showCostLibraryDeleteConfirmModal();
  }

  // Also used as snackbar id
  static readonly constRouter = "Cost library";

  // Snackbar stuff
  public showSnackbar(messageId: string, actionType: SnackbarEntryActionType, data: any) {
    this._snackbarService.show(ViewCostLibrariesComponent.constRouter, SnackbarEntryMessageType.Success, messageId, SnackbarEntryActionType.None);
  }

  costLibraryNavigation(costLibrary: CostLibraryDto) {
    this.router.navigate([`/libraries/costs/${costLibrary.id}`]);
  }

  onTabCostLibraryNavigation(event: KeyboardEvent, costLibrary: CostLibraryDto) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.costLibraryNavigation(costLibrary);
    }
  }

  confirmOk() {
    if (this.deleteCostLibraryDto) {
      this.costLibraryFacade.deleteCostLibrary(this.deleteCostLibraryDto.id);
      this.deleteCostLibraryDto = null;
      this.showSnackbar(this.translation.translate('libraries.costLibraries.view.snackBar.successfullyDeleted'), SnackbarEntryActionType.None, undefined);
    }
  }

  confirmCancel() {
    this.deleteCostLibraryDto = null;
  }

  showCostLibraryDeleteConfirmModal() {
    if (this.costLibraryDeleteConfirmModal) {
      const data = new ConfirmModalData();
      data.width = "500px";

      data.title = this.translation.translate('libraries.costLibraries.view.modalPopup.deleteConfirmationTitle');
      data.paragraphs = [this.translation.translate('libraries.costLibraries.view.modalPopup.deleteConfirmationDescription')];

      data.confirmText = this.translation.translate('delete');
      data.inputLabel = this.translation.translate('libraries.costLibraries.view.modalPopup.deleteText', {value: data.confirmText.toLowerCase()});

      data.cancelText = this.translation.translate('cancel');
      data.okText = this.translation.translate('delete');

      data.validatorBlur = (logic): boolean => {
        logic.value = logic.value.trim();
        return true;
      }

      this.costLibraryDeleteConfirmModal.init(data);
      this.costLibraryDeleteConfirmModal.show();
    }
  }
}

enum VclMoreKeys {
  statusOnline = "Enable Library Sharing",
  statusOffline = "Disable Library Sharing"
}
