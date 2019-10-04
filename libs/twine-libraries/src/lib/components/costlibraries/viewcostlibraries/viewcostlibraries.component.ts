import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { DropdownItem } from '../../../common/BaseDropdown';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { CostLibrariesFacade, CostLibraryDto } from '@hcworkspace/twine-persist';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import * as $ from 'jquery';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { SnackbarService } from '../../../common/snackbar/SnackbarService';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from '../../../common/snackbar/SnackbarEntry';
import { Router } from '@angular/router';
import { Key } from 'wijmo/wijmo';

@Component({
  selector: 'hcworkspace-viewcostlibraries',
  templateUrl: './viewcostlibraries.component.html',
  styleUrls: ['./viewcostlibraries.component.scss']
})
export class ViewCostLibrariesComponent implements OnInit, OnDestroy {
  costLibrary: CostLibraryDto;
  newCostLibraries$;
  moreMenuItems: DropdownItem[] = [];
  costLibraryCollection: CostLibraryDto[];
  deleteText: string = '';
  public name: TextInputLogic;

  @ViewChild('deleteInput', { static: false }) deleteInput: ElementRef;

  constructor(private costLibraryFacade: CostLibrariesFacade, private readonly _snackbarService: SnackbarService, private readonly router: Router) {
    this.costLibraryFacade.allCostlibraries$.subscribe(results => {
      this.costLibraryCollection = <CostLibraryDto[]>results;
    });
    this.name = new TextInputLogic();
  }

  ngOnInit() {
    this.newCostLibraries$ = this.costLibraryFacade.allCostlibraries$;
    this.costLibraryFacade.loadAll();
    this.costLibraryFacade.allCostlibraries$.subscribe(results => {
      var data = <CostLibraryDto[]>results;
      this.costLibraryCollection = data.sort((a, b) => {
        return a.lastModified === b.lastModified ? 0 : a.lastModified > b.lastModified ? -1 : 1;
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
        this.showSnackbar("ViewCostLibrariesComponent_CostLibraryIsOnline", [], SnackbarEntryActionType.None, undefined);
      }
      if (!costLibrary.isOnline) {
        this.showSnackbar("ViewCostLibrariesComponent_CostLibraryIsOffline", [], SnackbarEntryActionType.None, undefined);
      }
    }
  }
  private _keyCantDeleteModal: string = "#cantDeleteModal";

  //To display popup 
  showDeletePopup(costLibrary: CostLibraryDto) {
    debugger;
    this._keyCantDeleteModal = "#cantDeleteModal";
    this._keyCantDeleteModal = this._keyCantDeleteModal + costLibrary.id;
    $(this._keyCantDeleteModal).show();
    setTimeout(() => {
      if (this.deleteInput) {
        this.deleteInput.nativeElement.focus();
      }
    });
  }

  //To hide delete popup 
  hideDeletePopup() {
    $(this._keyCantDeleteModal).hide();
    this.value = '';
  }

  //Deleting Cost Library
  deleteCostLibrary(costLibrary: CostLibraryDto) {
    if (this.deleteText.toLowerCase() == 'delete') {
      this.costLibraryFacade.deleteCostLibrary(costLibrary.id);
      this.deleteText = "";
    }
    this.hideDeletePopup();
    this.showSnackbar("ViewCostLibrariesComponent_CostLibraryDeleted", [], SnackbarEntryActionType.None, undefined);
  }

  //Enable or disable delete button in the popup
  get deleteButtonDisabled() {
    // TODO: LOC
    if (this.value == 'delete')
      return false;
    else if (this.value! == 'delete' || this.hasValue || this.value.trim() == '')
      return true;
  }

  // To hold value from inputs
  get value() { return this.deleteText.toLowerCase(); }
  set value(val: string) {
    this.deleteText = val;
  }

  get hasValue(): boolean { return this.value != undefined && this.value.length > 0; }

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
}

enum VclMoreKeys {
  statusOnline = "Enable Library Sharing",
  statusOffline = "Disable Library Sharing"
}