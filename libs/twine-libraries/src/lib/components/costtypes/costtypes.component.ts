import { Component, OnInit, Input, EventEmitter, AfterViewChecked, ViewChild, ViewChildren, QueryList } from '@angular/core';
import { CosttypesFacade, CostCenter, CosttypesettingsFacade } from '@hcworkspace/twine-persist';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { CostTypeVM as CostType } from '../../../../../../apps/twineui/src/app/viewModel/costtype';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { TextInputLogic } from '../../common/textinput/TextInputLogic';
import { DropdownItem } from '../../common/BaseDropdown';
import { MoreKeys } from '../../common/MoreMenuComponent';
import 'rxjs/add/operator/map'
import { FocusHelper } from '../../utils/focus-helper/focus-helper';
import { SnackbarService } from '../../common/snackbar/SnackbarService';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from '../../common/snackbar/SnackbarEntry';
import { Router } from '@angular/router';
import { Key } from 'wijmo/wijmo';
import * as $ from 'jquery';
import { SidePanelComponent } from '../../common/side-panel/side-panel.component';
import { CosttypeRowComponent } from '../costtype-row/costtype-row.component';

@Component({
  selector: 'hcworkspace-costtypetable',
  templateUrl: './costtypes.component.html',
  styleUrls: ['./costtypes.component.scss']
})
export class CosttypeTableComponent implements OnInit, AfterViewChecked {
  @Input() textInput: TextInputLogic;
  recentModifiedDate: Date;
  getElementText = LocalizationManager.getElementText;
  costtypes$ = null;
  costTypeData: CostType[] = [];
  moreMenuItems: DropdownItem[] = [];
  dateModified: Date;
  isSidePanel = false;
  public name: TextInputLogic;
  hasError: Boolean;
  showSettingsPanel = false;
  readonly breadcrumbItems: [string, string][] = [];

  get disableExistingRowsExceptNewRow() {
    if (this.costTypeData) {
      var isNewRowExists = this.costTypeData.find(x => x.isNewCostType);
      if (isNewRowExists) {
        return true;
      }
    }
    return false;
  }

  public focusHelper = new FocusHelper();

  @ViewChild('costTypeSettingsPanel', { static: false }) costTypeSettingsPanel: SidePanelComponent;
  @ViewChildren(CosttypeRowComponent) costTypeRow: QueryList<CosttypeRowComponent>;
  
  constructor(private router: Router, public costtypefacade: CosttypesFacade, public costtypeSettingsFacade: CosttypesettingsFacade, 
    private readonly _snackbarService: SnackbarService) {
    this.dateModified = new Date();
    this.recentModifiedDate = new Date();
    this.name = new TextInputLogic();
  }

  ngOnInit() {
    this.costtypefacade.allCosttypes$.subscribe(results => {
      this.costTypeData = [];
      results.forEach(result => {
        // Exclude deleted ones
        if (!result.isDeleted) {
          let costType = new CostType();
          //Object.assign(costType, result);
          costType.loadFromDto(result);
          this.costTypeData.push(costType);
        }
      });
    });

    this.costtypes$ = this.costtypefacade.allCosttypes$;
    this.costtypefacade.loadAllCostTypes();

    this.setBreadcrumbs();

    var moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreMenuItems.push(moreMenuItems);

    let moreMenuClicked = new DropdownItem(LocalizationManager.getElementText('Duplicate'));
    moreMenuClicked.key = MoreKeys.Duplicate;
    this.moreMenuItems.push(moreMenuClicked);
  }

  get adding() {
    return this.costTypeData && this.costTypeData.any(r => r.isNewCostType);
  }

  nameHasError: boolean;

  get isNameHasError() {
    var costTypeRow = this.costTypeRow.toArray();
    debugger;
    if (costTypeRow.length > 0) {
      costTypeRow.forEach(element =>{
        if(element.name.hasError)
        return true;
      });
    }
    return false;
  }

  addCostType() {
    if (!this.adding && !this.hasError || !this.isNameHasError) {
      var costType = new CostType();
      this.costTypeData.push(costType);
      this.scrollToBottom();
      this.focusHelper.requestFocusOnId("costcategory-name-" + costType.id);
    }
  }

  private scrollToBottom() {
    // Scroll to div's bottom
    const elem = document.getElementById("div-costtype-table") as HTMLElement;
    elem.scrollTop = elem.scrollHeight;
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  costTypeUpdated(costType: CostType) {
    this.recentModifiedDate = costType.lastModified;
    // this.costTypeData.forEach(costData => {
    //   if (costData.id === _costTypes.id) {
    //     costData = _costTypes;
    // }
    // });
  }

  costTypeAdded(id: string) {
    // TODO: Snack Bar.
  }
  moreClicked(key: string, costType: CostType) {
    if (key == 'delete') {
      this.deleteCostType(costType);
    }
    if (key == 'duplicate') {
      this.duplicateCostType(costType);
    }
  }

  private costTypeDeleted(costType: CostType) {

    costType.pendingDelete = false;
    this.costTypeData.remove(costType);
    this.scrollToBottom();
    costType.isDeleted = true;
    this.showSnackbar("CosttypeTableComponent_CostTypeDeleted", [costType.code], SnackbarEntryActionType.Undo, { action: MoreKeys.Delete, item: costType });
  }

  duplicateCostType(costType: CostType) {

    if (costType.isNewCostType)
      return;

    // prevent duplicating while a duplicate already in progress
    if (costType.pendingDuplicate || costType.pendingDelete) {
      console.log("skipped duplicating costtype: " + costType.name);
      return;
    }
    console.log("begin duplicating costtype: " + costType.name);
    let data = this.costTypeData.any(i => i.id === costType.id);
    console.log("success duplicating: " + costType.name);
    if (data) {
      costType.pendingDuplicate = false;
      this.costtypefacade.duplicateCostType(costType);
      this.scrollToBottom();
    }
  }

  public deleteCostType(costType: CostType) {
    if (costType.pendingDelete) {
      console.log("skipped deleting costtype: " + costType.name);
      return;
    }
    if (costType.isNewCostType) {
      costType.pendingDelete = true;
      this.costTypeDeleted(costType);
      return;
    }
    const id = Object.throwIfUndefined(costType.id);
    costType.pendingDelete = true;

    for (let i = 0; i < this.costTypeData.length; i++) {
      if (id === this.costTypeData[i].id) {
        costType.pendingDelete = false;
        costType = this.costTypeData[i];
        console.log(costType);
        this.costtypefacade.deleteCostType(id);
        this.costTypeDeleted(costType);
      }
    }
  }

  escapeNewRow(costType: CostType) {
    let data = this.costTypeData && this.costTypeData.any(r => r.isNewCostType);
    if(data){
      costType.pendingDelete = false;
      this.costTypeData.remove(costType);
      this.scrollToBottom();
      costType.isDeleted = true;
    }
  }

  navigateToLibrariesPage() {
    this.router.navigate(['/libraries/cost']);
  }

  onTabKey(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.navigateToLibrariesPage();
    }
  }

  private _keyCantUpdateModal:string ='#cantUpdateModal';
  
  closePopup() {
    $(this._keyCantUpdateModal).hide();
  }

  // Snackbar stuff
  showSnackbar(messageId: string, messageArgs: string[], actionType: SnackbarEntryActionType, data: any) {
    this._snackbarService.show("cost-types", SnackbarEntryMessageType.Success, LocalizationManager.getElementText(messageId, messageArgs), actionType, data => this.onSnackbarUndo(data), data);
  }

  private onSnackbarUndo(data: any) {
    if (data.action == MoreKeys.Delete){
      this.costtypefacade.restoreCostType(data.item);
      // Clear its flag and add CT back
      data.item.isDeleted = undefined;
      this.costTypeData.push(data.item);
      this.scrollToBottom();
    }
  }

  openSettings() {
    if (this.costTypeSettingsPanel) {
      this.showSettingsPanel = true;
      this.costTypeSettingsPanel.show();
    }
  }

  onCloseSettings() {
    this.showSettingsPanel = false;
  }

  setBreadcrumbs() {
    this.breadcrumbItems.clear();
    this.breadcrumbItems.push([LocalizationManager.getElementText('Generic_Cost_Types'), '/libraries/cost']);
    this.breadcrumbItems.push([LocalizationManager.getElementText('Cost_Types_List'), '']);
  }
}
