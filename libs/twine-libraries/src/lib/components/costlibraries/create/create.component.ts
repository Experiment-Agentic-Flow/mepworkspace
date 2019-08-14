import { Component, OnInit, AfterViewChecked } from '@angular/core';
import { Router } from '@angular/router';
import { takeWhile, withLatestFrom } from 'rxjs/operators';
import { Key } from 'wijmo/wijmo';
import { FilterChipConfig, InputChipConfig, ChipItem } from '../chip/ChipComponent';
import { ChipWbsBoxComponent } from '../chip-wbsbox/ChipWbsBoxComponent';
import {
  SystemwbsesFacade,
  CostCenter,
  CostLibraryDto,
  CostLibrariesFacade,
  CostLibraryCreateDto
} from '@hcworkspace/twine-persist';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { FocusHelper } from '../../../utils/focus-helper/focus-helper';
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';

export const CostLibraryCreationComponentConsts = {
  maxLengths: {
    costLibraryName: 100
  },
  minLengths: {
    costLibraryName: 3
  },
  key: 'costlibrary'
};

export class TextInputValidator {
  // Generic validators
  // 2nd param must match ErrorMessagesComponent's
  static validateMinLength(logic: TextInputLogic, minLength: number) {
    if (logic.value.length > 0 && logic.value.length < minLength) {
      logic.errorCode = 'FieldDataError_FieldMustBeMoreChars';
      logic.errorArgs = { minLength: minLength };
      return false;
    }
    return true;
  }

  // Ditto
  static validateMaxLength(logic: TextInputLogic, maxLength: number) {
    if (logic.value.length > maxLength) {
      logic.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      logic.errorArgs = { maxLength: maxLength };
      return false;
    }
    return true;
  }

  static validateRequired(logic: TextInputLogic) {
    if (!logic.hasValue || logic.value.trim() == '') {
      logic.errorCode = 'FieldDataError_FieldIsRequired';
      return false;
    }
    return true;
  }

  static clearErrorCode(logic: TextInputLogic): boolean {
    logic.errorCode = '';
    return true;
  }

  // CL name specific
  static validateCostLibraryNameKey(name: TextInputLogic) {
    if (!TextInputValidator.validateMaxLength(name, CostLibraryCreationComponentConsts.maxLengths.costLibraryName)) {
      return false;
    }
    if (!TextInputValidator.validateMinLength(name, CostLibraryCreationComponentConsts.minLengths.costLibraryName)) {
      return false;
    }
    return TextInputValidator.clearErrorCode(name);
  }

  static validateCostLibraryNameBlur(name: TextInputLogic) {
    if (!TextInputValidator.validateRequired(name)) {
      return false;
    }
    if (name.dirty && name.value != undefined) {
        let trim = name.value.trim();
        if (name.value != trim) name.value = trim;

        if (!TextInputValidator.validateMaxLength(name, CostLibraryCreationComponentConsts.maxLengths.costLibraryName)) {
            return false;
        }

        if (!TextInputValidator.validateMinLength(name, CostLibraryCreationComponentConsts.minLengths.costLibraryName)) {
            return false;
        }

        if (name.hasError) return false;
    }
    return true;
  }
}

// TODO: Rename to CreateLibraryComponent, avoiding collision w/ other creators
@Component({
  selector: 'hcworkspace-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
  host: {
    '(document:keyup)': 'onKeyUp($event)'
  }
})
export class CreateComponent implements OnInit, AfterViewChecked {
  public name: TextInputLogic;
  consts = CostLibraryCreationComponentConsts;
  public createCostLibraryURL: string;
  enableOrDisableButtons: boolean = false;
  enableOrDisableRadioButton: boolean = false;
  wizardWbsChipConfig = new FilterChipConfig();
  wizardCostCenterChipConfig = new InputChipConfig(false);
  systemWbses = null;
  costCenters: CostCenter[] = [];
  costLibrary: CostLibraryDto[];
  public key = CostLibraryCreationComponentConsts.key;
  public selectedWbsIds: string[] = [];
  public focusHelper = new FocusHelper();
  hasCostCenterError: boolean;
  hasFieldError: boolean;
  private Id: number;
  private defaultName: string = "Cost Library [{0}]";

  nomenclature = {
    wizard1Title: 'CREATE NEW COST LIBRARY',
    wizard2Title: 'WORKING WITH ADDING COST LIBRARY ITEMS',
    enableMultiDimentional: 'Enable multi-dimensional pricing for items',
    multiPricingOn:
      'By turning this on, items will provide the ability to define multiple prices for any given item, in order to support different cost centers, or regional price differences',
    formViewTitle: 'Work in Form View',
    formViewDescription:
      'In this view, you will work with friendly form fields in order to add items, specify cost types and applicable work breakdown structures',
    gridViewTitle: 'Work in Grid View',
    gridViewDescription:
      'In this view, you will work in a traditional grid where item properties can be defined as columns'
  };

  constructor(
    private router: Router,
    private systemWbsesFacade: SystemwbsesFacade,
    private costLibraryFacade: CostLibrariesFacade,
    private costLibraryService: CostLibraryService
  ) {
    this.createCostLibraryURL = '/libraries/costs/create';
    this.name = new TextInputLogic();
    // TODO: Use validatorXXX here!
    this.name.validateKey = () => this.validateNameKey();
    this.name.validateBlur = () => this.validateNameBlur();
  }

  ngOnInit() {
    this.systemWbses = this.systemWbsesFacade.allSystemWbses$;
    this.systemWbsesFacade.loadAllSystemWbses();
    this.costLibraryFacade.allCostlibraries$.subscribe(result => {
      this.costLibrary = result;
      this.createCostLibraryName();
    });
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  cancel() {
    if (this.router.url.match(this.createCostLibraryURL)) {
      this.router.navigate(['/libraries']);
    }
  }

  // Creation steps from 1 to 2
  step = 1;

  //Creation Wizard Steps Defined
  get currentStepIsLast(): boolean {
    return this.step === 2;
  }

  get currentStepIsFirst(): boolean {
    return this.step === 1;
  }

  previous() {
    --this.step;
  }

  next() {
    const oldStep = this.step;
    if (this.step < 2)++this.step;
    if (this.step === oldStep) {
      this.createCostLibrary();
    }
  }

  setSwitchOnOrOff() {
    this.enableOrDisableButtons = !this.enableOrDisableButtons;
    this.focusHelper.requestFocusOnId('textInput');
  }

  onTabKeySwitchGroup(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.setSwitchOnOrOff();
    }
  }

  setSwitchRadioOn() {
    if (this.enableOrDisableRadioButton) this.enableOrDisableRadioButton = !this.enableOrDisableRadioButton;
  }

  setSwitchRadioOff() {
    if (this.enableOrDisableRadioButton === false) this.enableOrDisableRadioButton = !this.enableOrDisableRadioButton;
  }

  onTabRadioSwitchOn(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.setSwitchRadioOn();
      event.preventDefault();
    }
  }

  onTabRadioSwitchOff(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.setSwitchRadioOff();
      event.preventDefault();
    }
  }

  private onKeyUp(event: KeyboardEvent) {
    switch (event.keyCode) {
      case Key.Escape:
        this.cancel();
        break;
    }
  }
  onTabKeyEscape(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.cancel();
    }
  }

  addCostCenters(value: string, costcenter: ChipWbsBoxComponent) {
    // TODO: Push value to the appropriate model
    let center: CostCenter = { id: value, name: value };
    //TODO: Assign Id
    this.costCenters.push(center);
    costcenter.addChip(center, true);
  }

  updateCostCenter(chipItem: ChipItem) {
    let item = this.costCenters.firstOrDefault(i => i.id == chipItem.id); 
    if(item){
      item.id=chipItem.text;
      item.name = chipItem.text;
    }
  }

  removeCostCenter(chipItem: ChipItem) {
    // tslint:disable-next-line: triple-equals
    let item = this.costCenters.firstOrDefault(i => i.name == chipItem.text);
    this.costCenters.remove(item);
  }

  removeEditCostCenter(chipItem: ChipItem) {
    // tslint:disable-next-line: triple-equals
    let item = this.costCenters.firstOrDefault(i => i.id == chipItem.id);
    if ((chipItem.isSelected = true)) return this.costCenters.remove(item);
  }

  validateNameKey(): boolean {
    return TextInputValidator.validateCostLibraryNameKey(this.name);
  }

  validateNameBlur(): boolean {
    if (!TextInputValidator.validateCostLibraryNameBlur(this.name)) {
      return false;
    }
    if (this.costLibrary && this.name.dirty) {
      let nameInUse = this.costLibrary.any(p => p.name.toLowerCase() === this.name.value.toLowerCase());
      this.name.errorCode = nameInUse ? 'FieldDataError_CostLibraryAlreadyExists' : '';
      //this.name.errorArgs = { assetType: this.nomenclatureAssetTypeCostLibrary };
    }
    return true;
  }

  errorCostCenter(raise: boolean) {
    if (raise) {
      this.hasCostCenterError = true;
      this.hasFieldError = true;
    } else {
      this.hasCostCenterError = false;
      this.hasFieldError = false;
    }
  }

  createCostLibraryName() {
    this.Id = 1;

    if (this.costLibrary) {
      while (true) {
        var existData = this.costLibrary.find(x => x.name === this.defaultName.format(this.Id.toString()));
        if (!existData) {
          this.name.value = this.defaultName.format(this.Id.toString());
          return;
        }
        else {
          this.Id++;
        }
      }
    }
    else {
      this.name.value = this.defaultName.format(this.Id.toString());
      return;
    }
  }

  get nextDisabled() {
    if (this.step === 1 && this.enableOrDisableButtons === true) {
      if (this.costCenters.length < 1) {
        this.hasFieldError = true;
        return this.hasFieldError;
      } else if (this.hasCostCenterError === true) {
        this.hasFieldError = true;
        return this.hasFieldError;
      }
    }
  }

  get createButtonDisabled() {
    if (this.step === 2) return this.step2Disabled;
    return false;
  }

  get step2Disabled() {
    return this.name.hasError;
  }

  createCostLibrary() {
    let cl: CostLibraryCreateDto = {
      id: '1',
      name: this.name.value,
      isOnline: false
    };
    cl.id = null;

    // Gee, it's an Observable
    // TODO: Get it right
    //cl.systemWbsIds = this.systemWbses;

    cl.WorkBreakDownTypeIds = this.selectedWbsIds;

    if (this.costCenters.length > 0) {
      cl.costCenterNames = new Array<string>();
      this.costCenters.forEach(cc => cl.costCenterNames.push(cc.name));
    }
    if (this.enableOrDisableButtons && this.costCenters.length > 0) {
      cl.costCenterNames = new Array<string>();
      this.costCenters.forEach(cc => cl.costCenterNames.push(cc.name));
    }

    // (ED - 080719) The ngrx store uses a ReplaySubject, so when you 
    // subscribe you get the current value, which is the last created 
    // library.  This causes an issue because it tries to navigate to 
    // previously created libraries when you subscribe (or undefined).
    // We really just want to create and get the returned Id, so I just
    // switched to use the service directly.
    // DW:TEST - Remove when done
    console.log(`Creating CL ${cl.name} w/ CC: `, cl.costCenterNames)
    this.costLibraryService.createCostLibrary(cl).subscribe(
      data => {
        console.log(`Created CL ${data.name} w/ CC: id=${data.id}`, data.costCenterNames)
        this.router.navigate([`/libraries/costs/${data.id}`]);
      },
      error => {
        if(error.status === 409){
          this.name.errorCode = 'FieldDataError_CostLibraryAlreadyExists' ;
        }
      });       
  }

  selectedSystemWbses(chipItem: ChipItem) {
    if (chipItem.isSelected) this.selectedWbsIds.push(chipItem.id);
    else this.selectedWbsIds.remove(chipItem.id);
  }
}
