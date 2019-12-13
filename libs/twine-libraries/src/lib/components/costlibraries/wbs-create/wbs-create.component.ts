import {
  Component,
  OnInit,
  ViewChild,
  ViewChildren,
  QueryList,
  ElementRef,
  AfterViewInit,
  AfterViewChecked
} from '@angular/core';
import { Router } from '@angular/router';
import { Key } from 'wijmo/wijmo';
import { TextInputLogic, TextInputLogicMode } from '../../../common/textinput/TextInputLogic';
import { PlusMinusTextInputComponent } from '../../../common/PlusMinusTextInputComponent';
import { SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { WbsTypeDto } from 'apps/twineui/src/app/dto/wbstype';
import { WbsHierarchyDto } from 'apps/twineui/src/app/dto/wbshierarchy';
import { FocusHelper } from '../../../utils/focus-helper/focus-helper';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';

export const WbsCreationComponentConsts = {
  maxLengths: {
    wbsHierarchyName: WbsHierarchyDto.constraints.name.maxLength,
    wbsTypeName: WbsTypeDto.constraints.name.maxLength,
    numberOfHierarchyLevels: WbsHierarchyDto.constraints.wbsTypes.maxNumberOf
  },
  minLengths: {
    wbsHierarchyName: WbsHierarchyDto.constraints.name.minLength,
    wbsTypeName: WbsTypeDto.constraints.name.minLength,
    numberOfHierarchyLevels: 1
  }
  //key: 'wbs'
};

export const enum StepIndicators {
  none = 0,
  step1of2 = 12,
  step2of2 = 22,
  // future
  step1of3 = 13,
  step2of3 = 23,
  step3of3 = 33
}

@Component({
  selector: 'hcworkspace-wbs-create',
  templateUrl: './wbs-create.component.html',
  styleUrls: ['./wbs-create.component.scss', '../../../common/textinput/TextInputComponent.css'],
  host: {
    '(document:keyup)': 'onKeyUp($event)'
  }
})
export class WbsCreateComponent implements OnInit, AfterViewInit, AfterViewChecked {
  @ViewChild(PlusMinusTextInputComponent, { static: false }) child: PlusMinusTextInputComponent;

  public numberOfLevelsLogic: TextInputLogic;
  public name: TextInputLogic;
  public level: TextInputLogic;
  //public title: Number;
  public wbsCreateURL: string;
  public focusHelper = new FocusHelper();
  public allowFlat = false;
  public createHierarchyOfWbsTypes = true;

  private defaultName = '';
  private defaultWbsTypeName = '';
  private defaultWbsTypeLabel = '';

  allWbsHierarchyNames: string[];
  consts = WbsCreationComponentConsts;

  enableOrDisableButtons: boolean = false;
  enableOrDisableRadioButton: boolean = false;
  hierarchyLevels: HierarchyLevel[] = [];
  spinnerFocusOutCalled: boolean;

  // keep track of where in the wizard we are
  public step;
  public firstStep;
  public lastStep;

  constructor(private router: Router, private systemWbsesFacade: SystemwbsesFacade) {
    // current design will be single-panel, just the second one
    this.firstStep = 2;
    this.lastStep = 2;

    this.setStep(this.firstStep);

    this.name = new TextInputLogic();
    this.level = new TextInputLogic();
    //this.title = 1;
    this.wbsCreateURL = '/libraries/wbs/create';
    this.numberOfLevelsLogic = new TextInputLogic(TextInputLogicMode.Integer);
    this.numberOfLevelsLogic.setInitialValue(1);
    this.name.validateKey = () => this.validateNameKey();
    this.name.validateBlur = () => this.validateNameBlur();
  }

  ngAfterViewInit() {
    this.initializePanelFocus();
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  ngOnInit() {
    this.defaultName = LocalizationManager.getElementText('default_wbs_hierarchy_name')
      .replace('[[0]]', '{0}')
      .trim();
    this.defaultWbsTypeName = LocalizationManager.getElementText('default_wbs_type_name')
      .replace('[[0]]', '{0}')
      .trim();
    this.defaultWbsTypeLabel = LocalizationManager.getElementText('default_wbs_type_label')
      .replace('[[0]]', '{0}')
      .trim();

    if (this.hierarchyLevels.length == 0) {
      this.hierarchyAdd();
    }

    this.systemWbsesFacade.loadAllSystemWbses();
    this.systemWbsesFacade.allSystemWbses$.subscribe(result => {
      // allSystemWbses$ result is an array of all the system top level
      // "hierarchy" wbsTypes, not all the system wbsTypes nor all the system wbses,
      // Probably need to rename some of these things
      //
      this.allWbsHierarchyNames = result.map(wbsType => wbsType.name);

      this.createDefaultWbsHierarchyName();
    });

    this.systemWbsesFacade.getSelectedWbsTypes$.subscribe(selectedWbsTypes => {
      if (selectedWbsTypes != null && selectedWbsTypes.length > 0) {
        let parentWbsType = selectedWbsTypes.find(swt => swt.parentWorkBreakDownTypeId == null);

        if (parentWbsType != null) {
          let delay = 0;
          if (this.isAutoGenerateName(parentWbsType.name))
            delay = 10000;

          setTimeout (() => this.router.navigate([`/libraries/wbs/${parentWbsType.id}`]), delay);
        }
      }
    });   
    this.systemWbsesFacade.error$.subscribe(error => {
      if (error != null && error.status === 409) {
        this.name.errorCode = 'FieldDataError_WbsAlreadyExists';
        this.name.focused = true;
      }
    });
  }

  private isAutoGenerateName(name: string): boolean {
    let index = name.indexOf("@");
    if (index > 0) {
      let parts = name.split("@");
      if (parts.length > 1) {
        let afterAmperand = parts[1];
        let char = afterAmperand[0];
        if (char >= "0" && char <= "9")
          return true;
      }
    }

    return false;
  }


  cancel() {
    if (this.router.url.match(this.wbsCreateURL)) {
      this.router.navigate(['/libraries']);
    }
  }

  public onKeyUp(event: KeyboardEvent) {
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

  onTabKeyEsc(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.cancel();
    }
  }

  get currentStepIsLast(): boolean {
    return this.step === this.lastStep;
  }

  get currentStepIsFirst(): boolean {
    return this.step === this.firstStep;
  }

  previous() {
    this.setStep(this.step - 1);
  }

  next() {
    this.setStep(this.step + 1);
  }

  // set the the step value and then set the correct initial focus
  setStep(step: number) {
    if (step < this.firstStep) step = this.firstStep;
    // don't allow stepping before first step
    else if (step > this.firstStep) step = this.lastStep; // don't allow stepping after last step

    this.step = step;
    this.initializePanelFocus();
  }

  initializePanelFocus(): void {
    let focusId = '';
    if (this.showingCreateFromOptions) {
      focusId = 'next-button'; // TODO: waiting for the dialog to support actual radio buttons or soemthing elese we can set focus on
    } else if (this.showingDefineWbsHierarchy) {
      focusId = 'name';
    } else if (this.showingRadioOptions) {
      focusId = this.createHierarchyOfWbsTypes ? 'hierarchical-wbs-types' : 'single-wbs=types';
    }

    if (focusId) this.focusHelper.requestFocusOnId(focusId);
  }

  createWbs() {
    const wbsTypeDto = new WbsTypeDto();
    wbsTypeDto.name = this.name.value;
    wbsTypeDto.code = wbsTypeDto.name.toIdentifier();

    let wbsCreateCollection = [];
    wbsCreateCollection.push(wbsTypeDto);

    let dtos: WbsTypeDto[] = [];

    this.hierarchyLevels.forEach(hLevel => {
      let dto = new WbsTypeDto();
      dto.name = hLevel.name.value;
      dto.code = dto.name.toIdentifier();

      dtos.push(dto);
    });

    dtos.forEach(dto => wbsCreateCollection.push(dto));

    this.systemWbsesFacade.createWbs(wbsCreateCollection);
  }

  createDefaultWbsHierarchyName() {
    let index = 1;

    if (this.allWbsHierarchyNames.length) {
      while (true) {
        let existData = this.allWbsHierarchyNames.find(
          wbsHierarchyName => wbsHierarchyName === this.defaultName.format(index.toString())
        );
        if (!existData) {
          this.name.value = this.defaultName.format(index.toString());
          return;
        } else {
          index++;
        }
      }
    } else {
      this.name.value = this.defaultName.format(index.toString());
      return;
    }
  }

  get createButtonDisabled() {
    if (this.step === this.lastStep)
      return this.name.hasError || this.numberOfLevelsLogic.hasError || this.hierarchyLevelHasError;

    return false;
  }

  get nextButtonDisabled() {
    return this.name.hasError || this.numberOfLevelsLogic.hasError || this.hierarchyLevelHasError;
  }

  get stepIndicator(): StepIndicators {
    let numberOfSteps = this.lastStep - this.firstStep + 1;

    if (numberOfSteps == 2) {
      if (this.step == 1) return StepIndicators.step1of2;
      if (this.step == 2) return StepIndicators.step2of2;
    } else if (numberOfSteps == 3) {
      if (this.step == 1) return StepIndicators.step1of3;
      if (this.step == 2) return StepIndicators.step2of3;
      if (this.step == 3) return StepIndicators.step3of3;
    }

    return StepIndicators.none;
  }

  get showingPreviousButton(): boolean {
    return this.step > this.firstStep;
  }

  get showingNextButton(): boolean {
    return this.step < this.lastStep;
  }

  get showingCreateButton(): boolean {
    return this.step == this.lastStep;
  }

  get showingCreateFromOptions(): boolean {
    return this.step == 1;
  }

  get showingDefineWbsHierarchy(): boolean {
    return this.step == 2 && this.createHierarchyOfWbsTypes;
  }

  get showingDefineWbsTypes(): boolean {
    return (this.allowFlat && this.step == 3) || this.step == 2;
  }

  // These are for a future mode where flat table creation is supported
  get showingRadioOptions(): boolean {
    return this.allowFlat && this.step == 2;
  }

  get showingDefineWbsTypesSingle(): boolean {
    return this.step == 3 && this.hierarchyLevels.length == 1;
  }

  get showingDefineWbsTypesHierarchical(): boolean {
    return this.step == 3 && this.hierarchyLevels.length > 1;
  }

  public setCreatingSingle(): void {
    this.createHierarchyOfWbsTypes = false;
    this.numberOfLevelsLogic.setValueDirect(1);
    while (this.hierarchyLevels.length > 1) this.hierarchyRemove();
  }

  public setCreatingHierarchy(): void {
    this.createHierarchyOfWbsTypes = true;
  }

  // manage the definitipon of the wbsTypes

  get hierarchyLevelHasError() {
    return this.hierarchyLevels.any(hl => hl.name.hasError);
  }

  createNewHierarchyLevel(): HierarchyLevel {
    let hierarchyLevel = new HierarchyLevel();
    let levelIndex = this.hierarchyLevels.length;
    let levelNumberText = (levelIndex + 1).toString();
    hierarchyLevel.name = new TextInputLogic();
    hierarchyLevel.index = levelIndex;
    hierarchyLevel.name.value = this.defaultWbsTypeName.format(levelNumberText);
    hierarchyLevel.label = this.defaultWbsTypeLabel.format(levelNumberText);
    hierarchyLevel.name.validateKey = () => this.validateHierarchyLevel(hierarchyLevel.index, true);
    hierarchyLevel.name.validateBlur = () => this.validateHierarchyLevel(hierarchyLevel.index, false);

    return hierarchyLevel;
  }

  hierarchyAdd() {
    if (this.spinnerFocusOutCalled == true) {
      let previousValue = this.hierarchyLevels.length.toString();
      this.numberOfLevelsLogic.value = previousValue;
      this.spinnerFocusOutCalled = false;
      return;
    }
    let hierarchyLevel = this.createNewHierarchyLevel();
    let hierarchyLevelInUse = this.hierarchyLevels.any(
      p => p.name.value.toLowerCase() === hierarchyLevel.name.value.toLowerCase()
    );
    hierarchyLevel.name.errorCode = hierarchyLevelInUse ? 'FieldDataError_WbsHierarchyLevelAlreadyExists' : '';

    if (this.hierarchyLevels.length < this.consts.maxLengths.numberOfHierarchyLevels) {
      this.hierarchyLevels.push(hierarchyLevel);
    } else {
      this.numberOfLevelsLogic.errorCode = 'FieldDataError_MaximumSupportedLevelsReached';
    }
  }

  hierarchysValidation() {
    if (this.numberOfLevelsLogic.integerValue > this.consts.maxLengths.numberOfHierarchyLevels) {
      this.numberOfLevelsLogic.errorCode = 'FieldDataError_MaximumSupportedLevelsReached';
    }
  }

  hierarchiesAdd(index: string) {
    if (this.numberOfLevelsLogic.integerValue == 0) {
      this.hierarchyLevels = [];
      this.numberOfLevelsLogic.setInitialValue(1);
    }
    if (this.numberOfLevelsLogic.value == '') {
      let previousValue = this.hierarchyLevels.length;
      this.numberOfLevelsLogic.setValueDirect(previousValue);
    }
    if (this.numberOfLevelsLogic.integerValue > this.consts.maxLengths.numberOfHierarchyLevels) {
      let previousValue = this.hierarchyLevels.length;
      this.numberOfLevelsLogic.setValueDirect(previousValue);
      this.numberOfLevelsLogic.errorCode = 'FieldDataError_MaximumSupportedLevelsReached';
      this.spinnerFocusOutCalled = true;
    }
    if (this.numberOfLevelsLogic.integerValue > 0) {
      this.numberOfLevelsLogic.errorCode = '';
    }

    if (this.numberOfLevelsLogic.integerValue > this.hierarchyLevels.length) {
      for (let ip = 1; ip <= this.numberOfLevelsLogic.integerValue - this.hierarchyLevels.length; ip + length) {
        let hierarchyLevel = this.createNewHierarchyLevel();
        let hierarchyLevelInUse = this.hierarchyLevels.any(
          p => p.name.value.toLowerCase() === hierarchyLevel.name.value.toLowerCase()
        );
        hierarchyLevel.name.errorCode = hierarchyLevelInUse ? 'FieldDataError_WbsHierarchyLevelAlreadyExists' : '';
        this.hierarchyLevels.push(hierarchyLevel);
      }
    } else {
      let length = this.hierarchyLevels.length;
      for (let ip = 1; ip <= length - this.numberOfLevelsLogic.integerValue; ip++) {
        this.hierarchyLevels.pop();
      }
    }
  }

  hierarchyRemove() {
    if (this.spinnerFocusOutCalled == true) {
      let previousValue = this.hierarchyLevels.length.toString();
      this.numberOfLevelsLogic.value = previousValue;
      this.spinnerFocusOutCalled = false;
      return;
    }
    if (this.hierarchyLevels.length > 1) {
      let hierarchyLevel = this.hierarchyLevels.pop();
      let hierarchyLevels = this.hierarchyLevels.filter(
        hl =>
          hl.name.value.toLocaleLowerCase().trim() === hierarchyLevel.name.value.toLocaleLowerCase().trim() &&
          (!hl.name.hasError || hl.name.errorCode == 'FieldDataError_WbsHierarchyLevelAlreadyExists')
      );

      if (
        hierarchyLevels &&
        hierarchyLevels.length > 0 &&
        hierarchyLevels.filter(hl => hl.name.hasError).length === hierarchyLevels.length
      ) {
        hierarchyLevels[0].name.errorCode = '';
        let i = 1;
        for (; i < hierarchyLevels.length; i++) {
          hierarchyLevels[i].name.errorCode = 'FieldDataError_WbsHierarchyLevelAlreadyExists';
        }
      }
    }
  }

  onKeyHierarchyAdd(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.hierarchyAdd();
    }
  }

  onKeyHierarchyRemove(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.hierarchyRemove();
    }
  }

  validateNameKey(): boolean {
    if (this.name.value.length > this.consts.maxLengths.wbsHierarchyName) {
      this.name.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.name.errorArgs = { maxLength: this.consts.maxLengths.wbsHierarchyName };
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
     // trim = trim.replace(/ +/g, " ");
      if (this.name.value != trim) this.name.value = trim;

      if (this.name.value.length > this.consts.maxLengths.wbsHierarchyName) {
        this.name.errorCode = 'FieldDataError_FieldMustBeFewerChars';
        this.name.errorArgs = { maxLength: this.consts.maxLengths.wbsHierarchyName };
        return false;
      }

      if (this.name.value.length > 0 && this.name.value.length < this.consts.minLengths.wbsHierarchyName) {
        this.name.errorCode = 'FieldDataError_FieldMustBeMoreChars';
        this.name.errorArgs = { minLength: this.consts.minLengths.wbsHierarchyName };
        return false;
      }

      if (this.name.hasError) return false;
    }

    if (this.allWbsHierarchyNames && this.name.dirty) {
      let nameInUse = this.allWbsHierarchyNames.any(name => name.toLowerCase() === this.name.value.toLowerCase());
      this.name.errorCode = nameInUse ? 'FieldDataError_WbsAlreadyExists' : '';
    }
    return true;
  }

  validateHierarchyLevel(index: number, onKey: boolean): boolean {
    this.hierarchyLevels
      .filter(hl => !hl.name.hasError || hl.name.errorCode == 'FieldDataError_FieldMustBeFewerChars')
      .forEach(hl => {
        let name = hl.name.value.trim();
        if (name.length > 0 && name.length > this.consts.maxLengths.wbsTypeName) {
          hl.name.errorCode = 'FieldDataError_FieldMustBeFewerChars';
          hl.name.errorArgs = { maxLength: this.consts.maxLengths.wbsTypeName };
        } else {
          hl.name.errorCode = '';
        }
      });

    let groupedHierarchyLevel = this.hierarchyLevels
      .filter(hl => hl.name && !(hl.name.errorCode == 'FieldDataError_FieldMustBeFewerChars'))
      .reduce((r, a) => {
        r[a.name.value.toLocaleLowerCase().trim()] = r[a.name.value.toLocaleLowerCase().trim()] || [];
        r[a.name.value.toLocaleLowerCase().trim()].push(a);
        return r;
      }, Object.create(null));

    Object.keys(groupedHierarchyLevel).forEach(key => {
      let hls = groupedHierarchyLevel[key];

      if (hls.length > 1) {
        let hl = hls.find(hl => hl.index === index);

        if (hl && !hl.name.hasError) {
          if (hls.filter(hl => hl.name.hasError).length < hls.length - 1) {
            if (!onKey) hl.name.errorCode = 'FieldDataError_WbsHierarchyLevelAlreadyExists';
          }
        } else {
          if (hls.filter(hl => hl.name.hasError).length == hls.length) {
            hls[0].name.errorCode = '';
            let i = 0;
            for (i = 1; i < hls.length; i++) {
              if (!onKey) hls[i].name.errorCode = 'FieldDataError_WbsHierarchyLevelAlreadyExists';
            }
          }
        }
      } else {
        hls[0].name.errorCode = '';
      }
    });

    return true;
  }

  hierarchyLevelFocusOut() {
    // If the user erases the default value and does not enter their own, set it to the default value upon clicking off the field
    for (let i = 0; i < this.hierarchyLevels.length; i++) {
      if (this.hierarchyLevels[i].name.dirty && this.hierarchyLevels[i].name.value != undefined) {
        let trim = this.hierarchyLevels[i].name.value.trim();
        if (this.hierarchyLevels[i].name.value != trim) this.hierarchyLevels[i].name.value = trim;

        if (!this.hierarchyLevels[i].name.value) {
          let data = this.hierarchyLevels[i].name.value = 'Level ' + (this.hierarchyLevels[i].index + 1);
          if(data) {
            var isDuplicate = this.hierarchyLevels.find(x=>x.name.value = data);
            if(isDuplicate){
              this.hierarchyLevels[i].name.errorCode = 'FieldDataError_WbsHierarchyLevelAlreadyExists';
            }
          }
        }
      }
    }
  }
}

export class HierarchyLevel {
  name: TextInputLogic;
  index: number; // 0 based
  label: string;
  code: string;

  get id(): string {
    return 'wbsType' + this.index;
  }
}
