import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';

export const CostLibraryCreationComponentConsts = {
  maxLengths: {
    costLibraryName: 100
  },
  minLengths: {
    LibraryName: 3
  }
};

@Component({
  selector: 'hcworkspace-newcostlibrary',
  templateUrl: './newcostlibrary.component.html',
  styleUrls: ['./newcostlibrary.component.scss']
})
export class NewCostLibraryComponent implements OnInit {
  public name: TextInputLogic;
  consts = CostLibraryCreationComponentConsts;

  constructor() {
    this.name = new TextInputLogic();
    this.name.setInitialValue('CostLibrary[1]');
    this.name.validateKey = () => this.validateNameKey();
  }

  ngOnInit() {}

  validateNameKey(): boolean {
    if (!this.name || this.name.value.trim() == '') {
      this.name.errorCode = 'FieldDataError_FieldIsRequired';
      return false;
    }
    if (this.name.value.length > this.consts.maxLengths.costLibraryName) {
      this.name.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.name.errorArgs = { maxLength: this.consts.maxLengths.costLibraryName };
      return false;
    }
    if (this.name.value.length > 0 && this.name.value.length < this.consts.minLengths.LibraryName) {
      this.name.errorCode = 'FieldDataError_FieldMustBeMoreChars';
      this.name.errorArgs = { minLength: this.consts.minLengths.LibraryName };
      return false;
    }

    this.name.errorCode = '';
    return true;
  }

  //Creation Wizard Steps Defined
  step = 1;

  //Disable buttons when error occurs in CS name field

  get createButtonDisabled() {
    if (this.step === 2) return this.buttonDisabled;
    return false;
  }

  private get buttonDisabled() {
    return this.name.hasError;
  }
}
