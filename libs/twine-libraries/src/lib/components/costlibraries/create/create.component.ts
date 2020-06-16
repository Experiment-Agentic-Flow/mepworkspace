import { Component, OnInit, AfterViewChecked } from '@angular/core';
import { Router } from '@angular/router';
import { Key } from '@grapecity/wijmo';
import { Guid } from 'guid-typescript';
import { FilterChipConfig, InputChipConfig, ChipItem } from '../chip/ChipComponent';
import { ChipWbsBoxComponent } from '../chip-wbsbox/ChipWbsBoxComponent';
import {
  SystemwbsesFacade,
  CostCenter,
  CostLibraryDto,
  CostLibrariesFacade,
  CostLibraryCreateDto
  //, WbsTypeClients
} from '@hcworkspace/twine-persist';
import { TextInputLogic, TextInputValidator } from '../../../common/textinput/TextInputLogic';
import { FocusHelper } from '../../../utils/focus-helper/focus-helper';
import { CostLibraryService } from '@hcworkspace/twine-persist';
import { TranslocoService } from '@ngneat/transloco';

export const CostLibraryCreationComponentConsts = {
  maxLengths: {
    costLibraryName: 100
  },
  minLengths: {
    costLibraryName: 3
  },
  key: 'costlibrary'
};

export class CostLibraryNameValidator {
  static validateKey(name: TextInputLogic) {
    if (!TextInputValidator.validateMaxLength(name, CostLibraryCreationComponentConsts.maxLengths.costLibraryName)) {
      return false;
    }
    return TextInputValidator.clearErrorCode(name);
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
  hasCostCenterError: boolean = false;  
  private Id: number;

  nomenclature = {
    wizard1Title: 'CREATE NEW COST LIBRARY',
    wizard2Title: 'WORKING WITH ADDING COST LIBRARY ITEMS',
    enableMultiDimensional: 'Enable multi-dimensional pricing for items',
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
    private costLibraryService: CostLibraryService,
    private translation: TranslocoService
  ) {
    this.createCostLibraryURL = '/libraries/costs/create';
    this.name = new TextInputLogic();
    this.name.validateKey = () => this.validateNameKey();
    this.name.validateBlur = () => this.validateNameBlur();

    this.wizardCostCenterChipConfig.itemExists = (chipItem: ChipItem) => {
      const ln = chipItem.text.toLocaleLowerCase();
      return this.costCenters.any(item => item.id !== chipItem.id && item.name.toLocaleLowerCase() === ln);
    };
  }

  ngOnInit() {
    this.systemWbsesFacade.allSystemWbses$.subscribe(res => {
      this.systemWbses = res.filter(ow => ow.isOnline == true).sort((a, b) => a.name.localeCompare(b.name));
      //this.systemWbses = res.filter(ow => ow.isOnline == true && ow.wbsTypeClient == WbsTypeClients.costLibrary).sort((a, b) => a.name.localeCompare(b.name));
    });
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

  // Uncomment it for For 2-Screen Wizard
  // Creation steps from 1 to 2
  //step = 1;

  //Creation Wizard Steps Defined
  // get currentStepIsLast(): boolean {
  //   return this.step === 2;
  // }

  // get currentStepIsFirst(): boolean {
  //   return this.step === 1;
  // }

  // previous() {
  //   --this.step;
  // }

  //next() {
  // const oldStep = this.step;
  // if (this.step < 2)++this.step;
  // if (this.step === oldStep) {
  //this.createCostLibrary();
  //}
  //}

  setSwitchOnOrOff() {
    this.enableOrDisableButtons = !this.enableOrDisableButtons;
    this.focusHelper.requestFocusOnId('cl-wizard-costcenter-input');
  }

  onTabKeySwitchGroup(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.setSwitchOnOrOff();
    }
  }

  // Uncomment it for For 2-Screen Wizard
  // setSwitchRadioOn() {
  //   if (this.enableOrDisableRadioButton) this.enableOrDisableRadioButton = !this.enableOrDisableRadioButton;
  // }

  // setSwitchRadioOff() {
  //   if (this.enableOrDisableRadioButton === false) this.enableOrDisableRadioButton = !this.enableOrDisableRadioButton;
  // }

  // onTabRadioSwitchOn(event: KeyboardEvent) {
  //   if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
  //     this.setSwitchRadioOn();
  //     event.preventDefault();
  //   }
  // }

  // onTabRadioSwitchOff(event: KeyboardEvent) {
  //   if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
  //     this.setSwitchRadioOff();
  //     event.preventDefault();
  //   }
  // }

  public onKeyUp(event: KeyboardEvent) {
    if (event.keyCode === Key.Escape) {
      this.cancel();
    }
  }
  onTabKeyEscape(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.cancel();
    }
  }

  addCostCenter(value: string, costcenter: ChipWbsBoxComponent) {
    // Can't use value as id due to possible duplicate
    let center: CostCenter = { id: Guid.create().toString(), name: value };
    this.costCenters.push(center);
    costcenter.addChip(center);
  }

  updateCostCenter(chipItem: ChipItem) {
    let center = this.costCenters.mustFind(i => i.id === chipItem.id);
    // Don't change center's id
    center.name = chipItem.text;
  }

  removeCostCenter(chipItemId: string) {
    // Must use id since text may change
    let center = this.costCenters.mustFind(i => i.id === chipItemId);
    this.costCenters.remove(center);
  }

  removeEditCostCenter(chipItemId: string) {
    let center = this.costCenters.mustFind(i => i.id === chipItemId);
    this.costCenters.remove(center);
  }

  validateNameKey(): boolean {
    return CostLibraryNameValidator.validateKey(this.name);
  }

  validateNameBlur(): boolean {
    if (!TextInputValidator.validateRequired(this.name)) {
      return false;
    }

    let value = this.name.value.trim();
    //value = value.replace(/ +/g, " ");
    // Set it back
    this.name.value = value;

    if (value.length > 0 && value.length < CostLibraryCreationComponentConsts.minLengths.costLibraryName) {
      this.name.errorCode = 'fieldMustBeMoreChars';
      this.name.errorArgs = { minLength: CostLibraryCreationComponentConsts.minLengths.costLibraryName };
      return false;
    }

    let sampleCostLibraryString = 'sample cost library';

    if (this.costLibrary && this.name.dirty) {
      const lower = value.toLowerCase();
      if (
        sampleCostLibraryString.trim().toLowerCase() === lower ||
        this.costLibrary.any(p => p.name.trim().toLowerCase() === lower)
      ) {
        this.name.errorCode = 'costLibraryAlreadyExists';
        return false;
      }
    }

    return true;
  }

  createCostLibraryName() {
    this.Id = 1;

    if (this.costLibrary) {
      while (true) {
        let defaultName = this.translation.translate('createCL.defaultCostLibraryName', { value: this.Id });
        var existData = this.costLibrary.find(x => x.name === defaultName);
        if (!existData) {
          this.name.value = defaultName;
          return;
        } else {
          this.Id++;
        }
      }
    } else {
      this.name.value = this.translation.translate('createCL.defaultCostLibraryName', { value: this.Id });
      return;
    }
  }

  // For 2-Screen
  /*get nextDisabled() {
  if (this.enableOrDisableButtons) {
    if (this.costCenters.length < 1) {
      return true;
    } else if (this.hasCostCenterError) {
      return true;
    }
  }
  return false;
}
*/

  get createButtonDisabled() {
    // For 2-Screen
    /*if (this.step === 2) return this.step2Disabled;
    return false;*/
    // For 1-Screen
    if (this.enableOrDisableButtons) {
      if (this.costCenters.length < 1) {
        return true;
      } else if (this.hasCostCenterError) {
        return true;
      }
    }
    return !this.name.hasValue || this.name.hasError;
  }

  // For 2-Screen
  // get step2Disabled() {
  //   return this.name.hasError;
  // }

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

    cl.workBreakdownTypeIds = this.selectedWbsIds;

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
    this.costLibraryService.createCostLibrary(cl).subscribe(
      data => {
        // Unit test may not have valid id, so check it out
        if (data.id) {
          this.router.navigate([`/libraries/costs/${data.id}`]);
        }
      },
      error => {
        if (error.status === 409) {
          this.name.errorCode = 'costLibraryAlreadyExists';
        }
      }
    );
  }

  selectedSystemWbses(chipItem: ChipItem) {
    if (chipItem.isSelected) this.selectedWbsIds.push(chipItem.id);
    else this.selectedWbsIds.remove(chipItem.id);
  }
}
