import { Component, OnInit, Input,EventEmitter, AfterViewChecked } from '@angular/core';
import { CosttypesFacade, CostCenter, CosttypesettingsFacade } from '@hcworkspace/twine-persist';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { CostTypeDto } from '../../../../../../apps/twineui/src/app/dto/costtype';
import { CosttypeRowComponent } from '../costtype-row/costtype-row.component';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { TextInputLogic } from '../../common/textinput/TextInputLogic';
import { DropdownItem } from '../../common/BaseDropdown';
import { MoreKeys } from '../../common/MoreMenuComponent';
import 'rxjs/add/operator/map'
import { Guid } from 'guid-typescript';
import { FocusHelper } from '../../utils/focus-helper/focus-helper';
import { CosttypeSettingsDto } from 'libs/twine-persist/src/lib/costtypesettings/models/costtypesettings';
import {CosttypesettingsComponent} from '../costtypesettings/costtypesettings.component'

@Component({
  selector: 'hcworkspace-costtypetable',
  templateUrl: './costtypes.component.html',
  styleUrls: ['./costtypes.component.scss']
})
export class CosttypeTableComponent implements OnInit, AfterViewChecked {
  @Input() textInput: TextInputLogic;
costTypeName :string;
  recentModifiedDate :Date;
  getElementText = LocalizationManager.getElementText;
  costtypes$ = null;
  costTypeData: CostTypeDto[] = [];
  moreMenuItems: DropdownItem[] = [];
  dateModified: Date;
  isSidePanel = false;

  public focusHelper = new FocusHelper();
 
  constructor(public costtypefacade: CosttypesFacade,public costtypeSettingsFacade: CosttypesettingsFacade) {
    this.dateModified=new Date();
    this.recentModifiedDate = new Date();
  }

  async ngOnInit() {
    
    this.costtypeSettingsFacade.costtypesettings$.subscribe(result => {
      this.costTypeName= result.name;
      //this.costtypeSettings.datemodified = this.dateModifiedSettings;
  });
    this.costtypefacade.allCosttypes$.subscribe(results => {
      this.costTypeData = [];
      results.forEach( result => {
        let costType= new CostTypeDto();
        Object.assign(costType, result);
        this.costTypeData.push(costType);
      });
     });

    this.costtypes$ = this.costtypefacade.allCosttypes$;
    this.costtypefacade.loadAllCostTypes();
    var moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreMenuItems.push(moreMenuItems);

    let moreMenuClicked = new DropdownItem(LocalizationManager.getElementText('Duplicate'));
    moreMenuClicked.key = MoreKeys.Duplicate;
    this.moreMenuItems.push(moreMenuClicked);
    }

  get adding() {
    return this.costTypeData && this.costTypeData.any(r => r.isNewCostCategory);   
  }

  addCostCategory() {
    if (!this.adding) {
      var costType = new CostTypeDto();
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
    
    this.costtypeSettingsFacade.costtypesettings$.subscribe(result => {
      this.costTypeName= result.name;
    });
  }

  costCategoryUpdated(_costTypes: CostTypeDto) {
    this.recentModifiedDate=_costTypes.lastModified;
    // this.costTypeData.forEach(costData => {
    //   if (costData.id === _costTypes.id) {
    //     costData = _costTypes;
    // }
    // });
  }

  costTypeAdded(id: number) {
    // TODO: Snack Bar.
  }
  moreClicked(key: string, costType: CostTypeDto) {
    if (key == 'delete') {
      this.deleteCostCategory(costType);
    }
    if(key == 'duplicate'){
      this.duplicateCostCategory(costType);
    }
  }

  private costTypeDeleted(costType: CostTypeDto) {
    // Can't undo delete since its users are moved
    costType.pendingDelete = false;
    this.costTypeData.remove(costType);
    this.scrollToBottom();
  }

  duplicateCostCategory(costTypeDto: CostTypeDto) {
    // Do nothing for new role (before name entered)
    if (costTypeDto.isNewCostCategory)
      return;

    // prevent duplicating while a duplicate already in progress
    if (costTypeDto.pendingDuplicate || costTypeDto.pendingDelete) {
      console.log("skipped duplicating costtype: " + costTypeDto.name);
      return;
    }
    console.log("begin duplicating costtype: " + costTypeDto.name);
    let data = this.costTypeData.any(i => i.id === costTypeDto.id);
    console.log("success duplicating: " + costTypeDto.name);
    if(data){
    costTypeDto.pendingDuplicate = false;
    this.costtypefacade.duplicateCostType(costTypeDto);
    this.scrollToBottom();
    }
  }

  public deleteCostCategory(costCategory: CostTypeDto) {
    if (costCategory.pendingDelete) {
      console.log("skipped deleting costtype: " + costCategory.name);
      return;
    }
    if (costCategory.isNewCostCategory) {
      costCategory.pendingDelete = true;
      this.costTypeDeleted(costCategory);
      return;
    }
    const id = Object.throwIfUndefined(costCategory.id);
    costCategory.pendingDelete = true;

    for (var i = 0; i < this.costTypeData.length; i++) {
      if (id === this.costTypeData[i].id) {
        costCategory.pendingDelete = false;
        costCategory = this.costTypeData[i];
        console.log(costCategory);
        this.costtypefacade.deleteCostType(id);
        this.costTypeDeleted(costCategory);
      }
    }

  }
  get gridContainerHeight(): string {
    return window.document.body.clientHeight - 240 + "px";
  }
}
