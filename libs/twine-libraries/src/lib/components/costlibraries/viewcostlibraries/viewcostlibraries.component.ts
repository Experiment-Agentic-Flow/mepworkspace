import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { DropdownItem } from '../../../common/BaseDropdown';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { CostLibrariesFacade, CostLibraryDto, SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { SnackbarService } from '../../../common/snackbar/SnackbarService';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from '../../../common/snackbar/SnackbarEntry';
import { Router } from '@angular/router';
import { Key } from 'wijmo/wijmo';
import { ConfirmModalData, BsConfirmModalComponent } from '../../../common/modals/bs-confirm-modal.component';
import { combineLatest } from 'rxjs';

@Component({
  selector: 'hcworkspace-viewcostlibraries',
  templateUrl: './viewcostlibraries.component.html',
  styleUrls: ['./viewcostlibraries.component.scss']
})
export class ViewCostLibrariesComponent implements OnInit, OnDestroy {
  @ViewChild('costLibraryDeleteConfirmModal', { static: true }) costLibraryDeleteConfirmModal: BsConfirmModalComponent;

  costLibrary: CostLibraryDto;
  newCostLibraries$;
  moreMenuItems: DropdownItem[] = [];
  costLibraryCollection: CostLibraryDto[];
  public name: TextInputLogic;
  deleteCostLibraryDto: CostLibraryDto;

  constructor(private costLibraryFacade: CostLibrariesFacade,
    private readonly _snackbarService: SnackbarService,
    private readonly router: Router,
    private systemWbsesFacade: SystemwbsesFacade) {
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


    let onlineItem = new DropdownItem(LocalizationManager.getElementText("Enable Library Sharing"));
    onlineItem.key = VclMoreKeys.statusOnline;
    this.moreMenuItems.push(onlineItem);

    let offlineItem = new DropdownItem(LocalizationManager.getElementText("Disable Library Sharing"));
    offlineItem.key = VclMoreKeys.statusOffline;
    this.moreMenuItems.push(offlineItem);

    let deleteItem = new DropdownItem(LocalizationManager.getElementText("Generic_Delete"));
    deleteItem.key = MoreKeys.Delete;
    this.moreMenuItems.push(deleteItem);
  }

  ngOnDestroy() { }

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

  moreClicked(key: string, costLibrary: CostLibraryDto, deleteInput: HTMLInputElement) {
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
        this.showSnackbar("ViewCostLibrariesComponent_CostLibraryIsOnline", [], SnackbarEntryActionType.None, undefined);
      }
      if (!costLibrary.isOnline) {
        this.showSnackbar("ViewCostLibrariesComponent_CostLibraryIsOffline", [], SnackbarEntryActionType.None, undefined);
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
  public showSnackbar(messageId: string, messageArgs: string[], actionType: SnackbarEntryActionType, data: any) {
    this._snackbarService.show(ViewCostLibrariesComponent.constRouter, SnackbarEntryMessageType.Success, LocalizationManager.getElementText(messageId, messageArgs), SnackbarEntryActionType.None);
  }

  costLibraryNavigation(costLibrary: CostLibraryDto) {
    this.router.navigate([`/libraries/costs/${costLibrary.id}`]);
  }

  onTabCostLibraryNavigation(event: KeyboardEvent, costLibrary: CostLibraryDto) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.costLibraryNavigation(costLibrary);
    }
  }

  sampleCostLibraryNavigation() {
    this.router.navigate([`/libraries/costs/12345`]);
  }

  onTabSampleCostLibraryNavigation(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.sampleCostLibraryNavigation();
    }
  }

  confirmOk() {
    if (this.deleteCostLibraryDto) {
      this.costLibraryFacade.deleteCostLibrary(this.deleteCostLibraryDto.id);
      this.deleteCostLibraryDto = null;
      this.showSnackbar("ViewCostLibrariesComponent_CostLibraryDeleted", [], SnackbarEntryActionType.None, undefined);
    }
  }

  confirmCancel() {
    this.deleteCostLibraryDto = null;
  }

  showCostLibraryDeleteConfirmModal() {
    if (this.costLibraryDeleteConfirmModal) {
      const data = new ConfirmModalData();
      data.width = "400px";

      data.title = LocalizationManager.getElementText('ViewCostLibrariesComponent_CostLibraryDeleteConfirmModal_Title');
      data.paragraphs = [LocalizationManager.getElementText('ViewCostLibrariesComponent_CostLibraryDeleteConfirmModal_Paragraph')];

      data.inputLabel = LocalizationManager.getElementText('ViewCostLibrariesComponent_CostLibraryDeleteConfirmModal_ConfirmTextIndicator');
      data.confirmText = LocalizationManager.getElementText("ViewCostLibrariesComponent_CostLibraryDeleteConfirmModal_ConfirmText").toLocaleLowerCase();

      data.cancelText = LocalizationManager.getElementText('Generic_Cancel');
      data.okText = LocalizationManager.getElementText('ViewCostLibrariesComponent_CostLibraryDeleteConfirmModal_ConfirmText');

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