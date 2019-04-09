import { Component, OnInit } from '@angular/core';
import { TextInputLogic } from '../common/TextInputLogic';

export const CostLibraryCreationComponentConsts = {
  maxLengths: {
      costLibraryName: 100,
  },
  minLengths: {
      LibraryName: 3,
  }
}

@Component({
  selector: 'hcworkspace-newcostlibrary',
  templateUrl: './newcostlibrary.component.html',
  styleUrls: ['./newcostlibrary.component.scss',
  ]
})

export class NewCostLibraryComponent implements OnInit {

  public name: TextInputLogic;
  consts = CostLibraryCreationComponentConsts;
  constructor() {
    this.name = new TextInputLogic();
    String.prototype.format = function () {
      let value = this;
      for (var arg in arguments) {
          value = value.replace("{" + arg + "}", arguments[arg])
      }
      return value;
  }
    this.name.validateKey = () => this.validateNameKey();
    // this.name.validatorBlur = () => this.validateNameBlur();
   }

  ngOnInit() {
  }

  validateNameKey(): boolean {
    if (!this.name || this.name.value.trim() == "") {
        this.name.errorCode = "FieldDataError_FieldIsRequired";
        return false;
    }
    if (this.name.value.length > this.consts.maxLengths.costLibraryName) {
        this.name.errorCode = "FieldDataError_FieldMustBeFewerChars";
        this.name.errorArgs = { maxLength: this.consts.maxLengths.costLibraryName };
        return false;
    }
    if (this.name.value.length > 0 && this.name.value.length < this.consts.minLengths.LibraryName) {
        this.name.errorCode = "FieldDataError_FieldMustBeMoreChars";
        this.name.errorArgs = { minLength: this.consts.minLengths.LibraryName };
        return false;
    }

    this.name.errorCode = "";
    return true;
}

// validateNameBlur(): boolean {
//   if (this.costLibraries && this.name.dirty) {
//       let nameInUse = this.costLibraries.any(p => p.name === this.name.value);
//       this.name.errorCode = nameInUse ? "FieldDataError_NameAlreadyExists" : "";
//       this.name.errorArgs = { assetType: this.nomenclatureAssetTypeCostLibrary };

//       if (this.name.hasError)
//           return false;
//   }
//   return true;
// }

  //Creation Wizard Steps Defined
  step = 1;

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
    if (this.step < 2)
        ++this.step;
}

//Disable buttons when error occurs in CS name field

get createButtonDisabled() {
    if (this.step === 2)
        return this.buttonDisabled;
    return false;
}

private get buttonDisabled() {
    return this.name.hasError;
}

}
