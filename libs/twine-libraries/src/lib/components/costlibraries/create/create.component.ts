import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { takeWhile, withLatestFrom } from 'rxjs/operators';
import { Key } from 'wijmo/wijmo';
import { Type2ChipConfig, Type1ChipConfig, ChipItem } from '../chip/ChipComponent';
import { ChipWbsBoxComponent } from '../chip-wbsbox/ChipWbsBoxComponent';
import { SystemwbsesFacade, CostCenter, CostLibraryDto, CostLibrariesFacade, CostLibraryCreateDto } from '@hcworkspace/twine-persist';
import { TextInputLogic } from '../common/TextInputLogic';

export const CostLibraryCreationComponentConsts = {
  maxLengths: {
    costLibraryName: 100
  },
  minLengths: {
    LibraryName: 3
  },
  key: 'costlibrary'
};

// TODO: Rename to CreateLibraryComponent, avoiding collision w/ other creators
@Component({
  selector: 'hcworkspace-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
  host: {
    "(document:keyup)": "onKeyUp($event)"
   }
})
export class CreateComponent implements OnInit {
  public name: TextInputLogic;
  consts = CostLibraryCreationComponentConsts;
  public createCostLibraryURL: string;
  enableOrDisableButtons: boolean = false;
  wizardWbsChipConfig = new Type2ChipConfig();
  wizardCostCenterChipConfig = new Type1ChipConfig(false);
  systemWbses = null;
  costCenters: CostCenter[] = [];
  costLibrary: CostLibraryDto;
  public key = CostLibraryCreationComponentConsts.key;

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
    private costLibraryFacade: CostLibrariesFacade
  ) {
    this.createCostLibraryURL = '/libraries/costs/create';
    this.name = new TextInputLogic();
    this.name.setInitialValue('Cost Library[1]');
    this.name.validateKey = () => this.validateNameKey();
    this.name.validateBlur = () => this.validateNameBlur();
  }

  ngOnInit() {
    this.systemWbses = this.systemWbsesFacade.allSystemWbses$;
    this.systemWbsesFacade.loadAllSystemWbses();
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
    if (this.step < 2) ++this.step;
    if (this.step === oldStep) {
      this.createCostLibrary();
    }
  }

  setSwitchOnOrOff() {
    this.enableOrDisableButtons = !this.enableOrDisableButtons;
  }

  onTabKeySwitchGroup(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.setSwitchOnOrOff();
    }
  }

  setSwitchRadioOn() {
    if (this.enableOrDisableButtons) this.enableOrDisableButtons = !this.enableOrDisableButtons;
  }

  setSwitchRadioOff() {
    if (this.enableOrDisableButtons === false) this.enableOrDisableButtons = !this.enableOrDisableButtons;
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

  removeCostCenter(chipItem: ChipItem) {
    // tslint:disable-next-line: triple-equals
    let item = this.costCenters.firstOrDefault(i => i.name == chipItem.text);
    this.costCenters.remove(item);
  }

  validateNameKey(): boolean {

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

  validateNameBlur(): boolean {
    if (!this.name.hasValue || this.name.value.trim() == '') {
      this.name.errorCode = 'FieldDataError_FieldIsRequired';
      return false;
    }

    if (this.name.hasError) return false;

    return true;
  }

  get createButtonDisabled() {
    if (this.step === 2) return this.buttonDisabled;
    return false;
  }

  private get buttonDisabled() {
    return this.name.hasError;
  }

  createCostLibrary() {
    // Just creating object using localStorage to create Cost Library
    // Remove it when facade done (Real api service)
    let cl: CostLibraryCreateDto = { id: '1', name: this.name.value };
    if (this.realService)
    {
      cl.id = null;

      // Gee, it's an Observable
      // TODO: Get it right
      //cl.systemWbsIds = this.systemWbses;

      if (this.costCenters.length > 0)
      {
        cl.costCenterNames = new Array<string>();
        this.costCenters.forEach(cc => cl.costCenterNames.push(cc.name));
      }
      this.costLibraryFacade.createCostLibrary(cl);
      // Give above a bit time
      setTimeout(() => {
        this.checkCreated();
      }, 750);

    } else {
      localStorage.setItem(this.key, cl.name)
      this.router.navigate([`/libraries/costs/${cl.id}`]);
    }
  }

  private checkCreated(){
    this.costLibraryFacade.loaded$.pipe(takeWhile(() => this.alive), withLatestFrom(this.costLibraryFacade.allCostlibraries$))
    .subscribe(([loaded, libs]) => {
      if (loaded && libs.length > 0) {
        let created = libs[libs.length - 1];
        console.log("CL found:", created.id);
        this.router.navigate([`/libraries/costs/${created.id}`]);
      }
      // TODO: Handle error here?
    });
  }

  realService = false;
  alive = true;
}
