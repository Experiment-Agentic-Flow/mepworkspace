import { Component, OnInit, Input,Output, EventEmitter } from '@angular/core';
import { Estimate } from '@hcworkspace/persist';
//import { DateTimeFormats } from "../../../common/localization/DateTimeFormats";

import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { TextInputLogic } from '../../common/textinput/TextInputLogic';
import 'rxjs/add/operator/map';
import { Guid } from 'guid-typescript';
import { CostType } from '../costtype-row/costtype-row.component';
import { CostTypeDto, CosttypesettingsFacade } from '@hcworkspace/twine-persist';
import { CosttypeSettingsDto } from 'libs/twine-persist/src/lib/costtypesettings/models/costtypesettings';
import { Key } from 'wijmo/wijmo';

export const costTypeHeaderConsts = {
  maxLengths: {
    costtypeheadername: 100
  },

  minLengths: {
    costtypeheadername: 3
  },
  key: 'costlibrary'
};

@Component({
  selector: 'hcworkspace-costtypesettings',
  templateUrl: './costtypesettings.component.html',
  styleUrls: ['./costtypesettings.component.scss'],
  host: {
    '(document:keyup)': 'onKeyUp($event)'
  }
})
export class CosttypesettingsComponent implements OnInit {
  //dateModifiedSettings: Date;
  createdOn: Date;
  isSidePanel: boolean = false;
  costTypeHeader$ = null;
  public name: TextInputLogic;
  datemodified: Date;
  enableText: boolean = false;

  

  @Input()
  dateModifiedSettings: Date
  
  costtypeSettings: CosttypeSettingsDto;
  //costType : CostTypeDto
  public consts = costTypeHeaderConsts;
  public key = costTypeHeaderConsts.key;


  @Input() textInput: TextInputLogic;
  onUpdate = new EventEmitter<any>();
 

  onNotifyDateModified(date:any):void {
    this.dateModifiedSettings = date;
  }

  

  constructor(private costtypeSettingsFacade: CosttypesettingsFacade) {
    
    this.dateModifiedSettings = new Date();
    this.createdOn = new Date();
    this.name = new TextInputLogic();
    this.datemodified = new Date();
    this.name.validateKey = () => this.validateNameKey();
    this.name.validateBlur = () => this.validateNameBlur();   
    // this.costtypeSettingsFacade.allCosttypesettings$.subscribe(results => {
    //   this.costtypeSettings = <CosttypeSettingsDto[]>results;
    // }); 
  }

  ngOnInit() {
    this.costtypeSettingsFacade.loadAll();
    this.costtypeSettingsFacade.costtypesettings$.subscribe(result => {
        this.costtypeSettings = result;
        this.name.setInitialValue(this.costtypeSettings.name);
        //this.costtypeSettings.datemodified = this.dateModifiedSettings;
    });
    // if (!this.costtypeSettings) this.costtypeSettings = new CostTypeDto();

    
  }

  beginEdit() {
    
    this.name.focused = true;
  }

  get toolTipCostHeaderName() {
    return this.name.hasValue ? this.name.value : '';
  }

  validateNameKey(): boolean {
    if (this.name.value.length > this.consts.maxLengths.costtypeheadername) {
      this.name.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.name.errorArgs = { maxLength: this.consts.maxLengths.costtypeheadername };
      return false;
    }

    if (this.name.value.length > 0 && this.name.value.length < this.consts.minLengths.costtypeheadername) {
      this.name.errorCode = 'FieldDataError_FieldMustBeMoreChars';
      this.name.errorArgs = { minLength: this.consts.minLengths.costtypeheadername };
      return false;
    }

    this.name.errorCode = '';
    return true;
  }

  validateNameBlur(): boolean {
    if (!this.name.hasValue || this.name.value.trim() == '') {
      this.name.errorCode = 'FieldDataError_FieldIsRequired';
      return false;
    }

    if (this.name.hasError) return false;

    return true;
  }

  onTabKeyEsc(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.beginEdit();
    }
  }

  applyNameChanges() {
    
    debugger;
    if (this.name.hasError) {
      return;
    }

    if (this.name.value == undefined) return;

    if (this.name.value != undefined) {
      const trim = this.name.value.trim();
      if (trim.length == 0) return;
    }
  
    this.costtypeSettings.name = this.name.value;
   // this.costtypeSettings.datemodified = new Date();
    this.costtypeSettingsFacade.editCosttypeSettings(this.costtypeSettings);
  }

}
