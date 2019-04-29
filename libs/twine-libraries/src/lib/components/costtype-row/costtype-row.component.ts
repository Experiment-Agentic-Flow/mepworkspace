import { Component, OnInit, ViewChild, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { TextInputLogic } from '../costlibraries/common/TextInputLogic';
import { TextInputComponent } from '../costlibraries/common/TextInputComponent';
import { ErrorMessagesComponent } from '../costlibraries/common/ErrorMessagesComponent';
import { DropdownItem } from '../../common/BaseDropdown';
import { CostTypeDto } from '@hcworkspace/twine-persist';
import { Router } from '@angular/router';
import {CosttypesFacade} from '@hcworkspace/twine-persist'

import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { MoreKeys } from '../../common/MoreMenuComponent';



export const costTypeConsts = {
  maxLengths: {
    costtypename: 30
  },

  minLengths: {
    costtypename: 3
  }
};

@Component({
  selector: 'hcworkspace-costtype-row',
  templateUrl: './costtype-row.component.html',
  styleUrls: ['./costtype-row.component.scss']
})
export class CosttypeRowComponent implements OnChanges {
  @Input() costtype: CostTypeDto;
  public consts = costTypeConsts;
  moreItems: DropdownItem[] = [];
  public CostCategoryTypes = [
    { name: 'Labor' },
    { name: 'Equipment' },
    { name: 'Material' },
    { name: 'Subcontractor' },
    { name: 'Other' }
  ];
  public name: TextInputLogic;

  
  constructor(private costTypesFacade: CosttypesFacade) {
    this.name = new TextInputLogic();
    
  }

  ngOnChanges() {
    if (this.costtype) this.name.setInitialValue(this.costtype.name);
    else console.log('No Value Received');

    let moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreItems.push(moreMenuItems);

    let moreMenuClicked = new DropdownItem(LocalizationManager.getElementText('Generic_Duplicate'));
    moreMenuClicked.key = MoreKeys.Duplicate;
    this.moreItems.push(moreMenuClicked);
  }

  applyNameChanges(){
   this.costtype.name= this.name.value;
   this.costtype.datemodified = new Date();
   this.costTypesFacade.editCostType(this.costtype);    
  }

  moreClicked(key: string) {
   switch (key) {
     case MoreKeys.Delete:
      "TODO : Cost type Delete"
     break;

     case MoreKeys.Duplicate:
     "TODO: Cost Type Duplicate"
     break;
  }

}
}
