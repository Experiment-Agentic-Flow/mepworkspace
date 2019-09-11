import { Component, OnInit, Input, EventEmitter, Output, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DateTimeFormats } from 'libs/twine-libraries/src/lib/common/localization/DateTimeFormats';
import { TextInputLogic, TextInputValidator } from 'libs/twine-libraries/src/lib/common/textinput/TextInputLogic';
import { WbsTypeVM } from 'apps/twineui/src/app/viewModel/wbstype';
import { SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { FocusHelper } from 'libs/twine-libraries/src/lib/utils/focus-helper/focus-helper';
import { Key } from 'wijmo/wijmo';
import { WbsTypeDto } from 'apps/twineui/src/app/dto/wbstype';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { TextInputComponent } from 'libs/twine-libraries/src/lib/common/textinput/TextInputComponent';
import { PlusMinusTextInputComponent } from 'libs/twine-libraries/src/lib/common/PlusMinusTextInputComponent';


export const WbsCreationComponentConsts = {
  maxLengths: {
    WbsName: 35,
    hierarchyLevelName: 35,
    hierarchyLevels: 7
  },
  minLengths: {
    WbsName: 3,
    hierarchyLevels: 1
  },
  key: 'wbs'
};


@Component({
  selector: 'hcworkspace-wbssettings',
  templateUrl: './wbssettings.component.html',
  styleUrls: ['./wbssettings.component.scss']
})
export class WbsSettingsComponent implements OnInit {
  @ViewChild(PlusMinusTextInputComponent, { static: false }) child: PlusMinusTextInputComponent;
  @Input() wbsType: WbsTypeVM;
  @Output() wbsUpdated = new EventEmitter<{wbs: WbsTypeDto, fieldName: string, extra?: any}>();
   public name = new TextInputLogic();
  isSidePanel: boolean = false;
  focusHelper = new FocusHelper();
  enableOrDisableButtons: boolean = false;

  consts = WbsCreationComponentConsts;
  wbs: WbsTypeDto;

  constructor(private router: Router,public readonly dateTimeFormats: DateTimeFormats, private systemWbsesFacade: SystemwbsesFacade ) { 
    this.name = new TextInputLogic();
    this.name.validateKey = () => this.validateNameKey();
    this.name.validateBlur = () => this.validateNameBlur();
  }

  ngOnInit() {
    console.log(this.wbsType)
    this.name.setInitialValue(this.wbsType.name)
    // this.systemWbsesFacade.loadAllSystemWbses();
    // this.systemWbsesFacade.allSystemWbses$.subscribe(result => {
    //   var desArray = JSON.parse(JSON.stringify(result));
      
    // });

    // this.systemWbsesFacade.getSelectedWbsTypes$.subscribe(selectedWbsTypes => {
    //   if (selectedWbsTypes) {
    //     let parentWbsType = selectedWbsTypes.find(swt => swt.parentWorkBreakDownTypeId == null);
    //     this.router.navigate([`/libraries/wbs/${parentWbsType.id}`]);
    //   }
    // }); 
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }
  
  get toolTipWbsName() {
    return this.name.hasValue ? this.name.value : '';
  }

  beginEdit() {
    this.name.focused = true;
    this.focusHelper.requestFocusOnId('name-');
  }  

  onTabKeyEsc(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.beginEdit();
    }
  }

validateNameKey(): boolean {
  if (this.name.value.length > this.consts.maxLengths.WbsName) {
    this.name.errorCode = 'FieldDataError_FieldMustBeFewerChars';
    this.name.errorArgs = { maxLength: this.consts.maxLengths.WbsName };
    return false;
  }

  if (this.name.value.length > 0 && this.name.value.length < this.consts.minLengths.WbsName) {
    this.name.errorCode = 'FieldDataError_FieldMustBeMoreChars';
    this.name.errorArgs = { minLength: this.consts.minLengths.WbsName };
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
  if (this.name.dirty && this.name.value != undefined) {
    let trim = this.name.value.trim();
    if (this.name.value != trim) this.name.value = trim;

    if (this.name.value.length > this.consts.maxLengths.WbsName) {
      this.name.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.name.errorArgs = { maxLength: this.consts.maxLengths.WbsName };
      return false;
    }

    if (this.name.value.length > 0 && this.name.value.length < this.consts.minLengths.WbsName) {
      this.name.errorCode = 'FieldDataError_FieldMustBeMoreChars';
      this.name.errorArgs = { minLength: this.consts.minLengths.WbsName };
      return false;
    }

    if (this.name.hasError) return false;
  }

  // if (this.wbs && this.name.dirty) {
  //   let nameInUse = this.wbs.any(p => p.name.toLowerCase() === this.name.value.toLowerCase());
  //   this.name.errorCode = nameInUse ? 'FieldDataError_WbsAlreadyExists' : '';
  // }
  return true;
}

changeName() {
  // if (this.name.hasChanges){
  //     const patch = new JsonPatch();
  //     patch.replace("/name", this.name.value.trim());

      
       
  //    this.systemWbsesFacade.updateWbsType(this.wbs , patch);
  }
}

