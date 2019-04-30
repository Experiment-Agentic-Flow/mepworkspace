import { Component, OnInit, ViewChild, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { TextInputLogic } from '../costlibraries/common/TextInputLogic';
import { TextInputComponent } from '../costlibraries/common/TextInputComponent';
import { ErrorMessagesComponent } from '../costlibraries/common/ErrorMessagesComponent';
import { DropdownItem } from '../../common/BaseDropdown';
import { CostTypeDto } from '@hcworkspace/twine-persist';
import { Router } from '@angular/router';
import { CosttypesFacade } from '@hcworkspace/twine-persist';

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
    { name: 'Material' },
    { name: 'Equipment' },
    { name: 'Subcontractor' },
    { name: 'Other' }
  ];
  public name: TextInputLogic;
  allCostTypes: CostTypeDto[];

  constructor(private costTypesFacade: CosttypesFacade) {
    this.name = new TextInputLogic();
    this.name.validateKey = () => this.validateNameKey();
    this.name.validateBlur = () => this.validateNameBlur();
  }

  ngOnChanges() {
    if (this.costtype) this.name.setInitialValue(this.costtype.name);
    else console.log('No Value Received');

    let moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreItems.push(moreMenuItems);

    let moreMenuClicked = new DropdownItem(LocalizationManager.getElementText('Duplicate'));
    moreMenuClicked.key = MoreKeys.Duplicate;
    this.moreItems.push(moreMenuClicked);
  }

  applyNameChanges() {
    this.costtype.name = this.name.value;
    this.costtype.datemodified = new Date();

    this.costTypesFacade.editCostType(this.costtype);
  }

  moreClicked(key: string) {
    switch (key) {
      case MoreKeys.Delete:
        'TODO : Cost type Delete';
        break;

      case MoreKeys.Duplicate:
        'TODO: Cost Type Duplicate';
        break;
    }
  }

  validateNameKey(): boolean {
    if (this.name.dirty && this.name.value != undefined) {
      if (this.name.value.length > this.consts.maxLengths.costtypename) {
        this.name.errorCode = 'FieldDataError_FieldMustBeFewerChars';
        this.name.errorArgs = { maxLength: this.consts.maxLengths.costtypename };
        return false;
      }
    }

    if (this.name.value == undefined || this.name.value.trim() == '') {
      this.name.errorCode = 'FieldDataError_FieldIsRequired';
      return false;
    }

    const res = this.name.value.isAlphaNumericSpecials();
    if (!res) {
      this.name.errorCode = 'FieldDataError_FieldMustBeSpecial';
      return false;
    }

    this.name.errorCode = '';
    return true;
  }

  validateNameBlur(): boolean {
    if (this.name.value == undefined || this.name.value.trim().length == 0) {
      this.name.errorCode = 'FieldDataError_FieldIsRequired';
      return false;
    }

    if (this.name.dirty && this.name.value != undefined) {
      let trim = this.name.value.trim();
      if (this.name.value != trim) this.name.value = trim;

      // better to check min length on Blur rather than Key
      if (this.name.value.length < this.consts.minLengths.costtypename) {
        this.name.errorCode = 'FieldDataError_FieldMustBeMoreChars';
        this.name.errorArgs = { minLength: this.consts.minLengths.costtypename };
        return false;
      }

      // if (this.allCostTypes && this.name.dirty) {
      //     let nameInUse = this.allCostTypes.any(p => p.name === this.name.value);
      //     this.name.errorCode = nameInUse ? "FieldDataError_NameAlreadyExists" : "";
      //     this.name.errorArgs = { assetType: this.nomenclatureAssetTypeDivision };

      //      if (this.name.hasError)
      //         return false;
      //     }
      // }

      this.name.errorCode = '';
      return true;
    }
  }
}
