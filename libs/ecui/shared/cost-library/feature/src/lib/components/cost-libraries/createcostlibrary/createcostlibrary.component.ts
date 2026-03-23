import { Component, OnInit, AfterViewChecked } from '@angular/core';
import { Router } from '@angular/router';
import { Guid } from 'guid-typescript';
import { CostCenterBasicDetails, CostLibrariesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  CostLibraryDto,
  CostLibraryCreateDto,
  CostLibraryService
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { WbsHierarchy } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsLoadSaveService, WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import {
  TextInputLogic,
  TextInputValidator,
  InputChipConfig,
  FilterChipConfig,
  ChipItem,
  ChipWbsBoxComponent,
  KeyboardEventKey,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  SnackbarService
} from '@hcworkspace/ecui/ui-common';
import { FocusHelper, FieldUtils } from '@hcworkspace/ecui/utils-common';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

//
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
  selector: 'twineworkspace-create',
  templateUrl: './createcostlibrary.component.html',
  styleUrls: ['./createcostlibrary.component.scss'],
  host: {
    '(document:keyup)': 'onKeyUp($event)'
  },
  standalone: false
})
export class CreateCostlibraryComponent implements OnInit, AfterViewChecked {
  public name: TextInputLogic;
  consts = CostLibraryCreationComponentConsts;
  public createCostLibraryURL: string;
  enableOrDisableButtons = false;
  enableOrDisableRadioButton = false;
  wizardWbsChipConfig = new FilterChipConfig();
  wizardCostCenterChipConfig = new InputChipConfig(false);
  wbsHierarchies: WbsHierarchy[] = undefined;
  costCenters: CostCenterBasicDetails[] = [];
  costLibraries: CostLibraryDto[];
  public key = CostLibraryCreationComponentConsts.key;
  public selectedWbsIds: string[] = [];
  public focusHelper = new FocusHelper();
  hasCostCenterError = false;
  private Id: number;
  placeholder: string;
  private unsubscribe = new Subject<void>();
  enableCostCenters = false;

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
    private wbsLoadSave: WbsLoadSaveService,
    private costLibraryFacade: CostLibrariesFacade,
    private costLibraryService: CostLibraryService,
    private translation: TranslocoService,
    private readonly _snackbarService: SnackbarService,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.createCostLibraryURL = '/libraries/costs/create';
    this.name = new TextInputLogic();
    this.name.validateKey = () => this.validateNameKey();
    this.name.validateBlur = () => this.validateNameBlur();

    this.wizardCostCenterChipConfig.itemExists = (chipItem: ChipItem) => {
      const ln = FieldUtils.toLocaleLowerCase(chipItem.text);
      return this.costCenters.some(item => item.id !== chipItem.id && FieldUtils.toLocaleLowerCase(item.name) === ln);
    };

    this.featureFlagsApi.flagsLoaded$.pipe(takeUntil(this.unsubscribe)).subscribe((flagLoaded) => {
      this.featureFlagsApi.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe((data) => {
        if (flagLoaded && data != undefined) {
          this.enableCostCenters = data.Twine_CostCenters ?? false;
        }
      });
    });
  }

  ngOnInit() {
    this.wbsLoadSave.getWbsHierarchies().subscribe(res => {
      this.wbsHierarchies = res
        .filter(ow => ow.isOnline === true && ow.wbsTypeClient === WbsTypeClients.system)
        .sort((a, b) => FieldUtils.compareStrings(a.name, b.name));
    });

    this.costLibraryFacade.allCostlibraries$.subscribe(result => {
      this.costLibraries = result;
      //this.createCostLibraryName();
    });

    this.costLibraryFacade.loadError$.pipe(takeUntil(this.unsubscribe)).subscribe(error => {
      if (error) {
        this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } });
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.loadingData'),
          SnackbarEntryMessageType.Error,
          SnackbarEntryActionType.None
        );
        this.costLibraryFacade.clearCostLibraryError();
      }
    });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  // Snackbar stuff
  public showSnackbar(
    message: string,
    messageType: SnackbarEntryMessageType,
    actionType: SnackbarEntryActionType
  ) {
    this._snackbarService.show("Cost Library", messageType, message, actionType);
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
    if (this.enableOrDisableButtons || !this.enableOrDisableButtons) {
      this.placeholder = this.translation.translate('createCostLibrary.costCenterPlaceholder');
      for (let i = 0; i < this.costCenters.length; i++) {
        const cc = this.costCenters.filter(cc => cc.name === this.costCenters[i].name);
        if (cc.length > 1) {
          this.costCenters.splice(i, 1);
        }
      }
    }

    this.focusHelper.requestFocusOnId('cl-wizard-costcenter-input');
  }

  onTabKeySwitchGroup(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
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
    if (event.key === 'Escape') {
      this.cancel();
    }
  }
  onTabKeyEscape(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.cancel();
    }
  }

  addCostCenter(value: string, costcenter: ChipWbsBoxComponent) {
    // Can't use value as id due to possible duplicate
    const center: CostCenterBasicDetails = { id: Guid.create().toString(), name: value };
    this.costCenters.push(center);
    costcenter.addChip(center);
  }

  updateCostCenter(chipItem: ChipItem) {
    const center = this.costCenters.mustFind(i => i.id === chipItem.id);
    // Don't change center's id
    center.name = chipItem.text;
  }

  removeCostCenter(chipItemId: string) {
    // Must use id since text may change
    const center = this.costCenters.mustFind(i => i.id === chipItemId);
    this.costCenters.remove(center);
  }

  removeEditCostCenter(chipItemId: string) {
    const center = this.costCenters.mustFind(i => i.id === chipItemId);
    this.costCenters.remove(center);
  }

  validateNameKey(): boolean {
    return CostLibraryNameValidator.validateKey(this.name);
  }

  validateNameBlur(): boolean {
    if (!TextInputValidator.validateRequired(this.name)) {
      return false;
    }

    const value = this.name.value.trim();
    //value = value.replace(/ +/g, " ");
    // Set it back
    this.name.value = value;

    if (value.length > 0 && value.length < CostLibraryCreationComponentConsts.minLengths.costLibraryName) {
      this.name.errorCode = 'fieldMustBeMoreChars';
      this.name.errorArgs = { minLength: CostLibraryCreationComponentConsts.minLengths.costLibraryName };
      return false;
    }
    //To resolve the duplicate name of sample cost library
    // let sampleCostLibraryString = 'sample cost library';

    if (this.costLibraries && this.name.dirty) {
      const lower = FieldUtils.toLocaleLowerCase(value);
      if (
        // sampleCostLibraryString.trim().toLowerCase() === lower ||
        this.costLibraries.some(p => FieldUtils.toLocaleLowerCase(p.name.trim()) === lower)
      ) {
        this.name.errorCode = 'costLibraryAlreadyExists';
        return false;
      }
    }

    return true;
  }

  // createCostLibraryName() {
  //   this.Id = 1;

  //   if (this.costLibraries) {
  //     while (true) {
  //       const defaultName = this.translation.translate('createCostLibrary.defaultCostLibraryName', { value: this.Id });
  //       const existData = this.costLibraries.find(x => x.name === defaultName);
  //       if (!existData) {
  //         this.name.value = defaultName;
  //         return;
  //       } else {
  //         this.Id++;
  //       }
  //     }
  //   } else {
  //     this.name.value = this.translation.translate('createCostLibrary.defaultCostLibraryName', { value: this.Id });
  //     return;
  //   }
  // }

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
    const cl: CostLibraryCreateDto = {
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
        } else {
          this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } });
          this.showSnackbar(
            this.translation.translate('errorMessageForServiceFailures.creatingLibrary'),
            SnackbarEntryMessageType.Error,
            SnackbarEntryActionType.None
          );
        }
      }
    );
  }

  selectedWbsChip(chipItem: ChipItem) {
    if (chipItem.isSelected)
        this.selectedWbsIds.push(chipItem.id);
    else
        this.selectedWbsIds.remove(chipItem.id);
  }

  onTogglePlaceholder(items: ChipItem[]): string {
    if(items?.length > 0 ) {
      return this.placeholder = '';
    } else {
      return this.placeholder = this.translation.translate('createCostLibrary.costCenterPlaceholder', { value: this.Id });
    }
  }
}
