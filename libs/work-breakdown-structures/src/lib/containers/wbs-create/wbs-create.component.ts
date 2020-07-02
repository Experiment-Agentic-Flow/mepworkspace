import { Component, OnInit, ViewChild, Input, AfterViewInit, AfterViewChecked, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { Key } from '@grapecity/wijmo';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { WbsCreationComponentConsts, WbsCreateHierarchyLevel } from '../../models/wbs-model';
import {
  FocusHelper,
  PlusMinusTextInputComponent,
  TextInputLogic,
  TextInputLogicMode
} from '@hcworkspace/twine-libraries';
import { SystemwbsesFacade, WbsTypeDto, WbsTypeClients } from '@hcworkspace/twine-persist';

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
  styleUrls: ['./wbs-create.component.scss'],
  host: {
    '(document:keyup)': 'onKeyUp($event)'
  }
})
export class WbsCreateComponent implements OnInit, AfterViewInit, AfterViewChecked {
  @ViewChild(PlusMinusTextInputComponent, { static: false }) child: PlusMinusTextInputComponent;
  // To be set by estimate component; see if this component can be changed w/ minimum effort for embedding in the side panel
  // TODO: Move it to WBS setting component if it's going to support creating estmate WBSes
  @Input() clientInfo: { clientType: number; clientId: string; clientName: string };
  @Input() notVisible: boolean = false;
  @Output() cancelClicked = new EventEmitter();
  
  public numberOfLevelsLogic: TextInputLogic;
  public name: TextInputLogic;
  public level: TextInputLogic;
  //public title: Number;
  public wbsCreateURL: string;
  public focusHelper = new FocusHelper();
  public allowFlat = false;
  public createHierarchyOfWbsTypes = true;
  private unsubscribe = new Subject<void>();

  allWbsHierarchyNames: string[];
  allEstimateHierarchyNames: string[];
  consts = WbsCreationComponentConsts;

  enableOrDisableButtons: boolean = false;
  enableOrDisableRadioButton: boolean = false;
  hierarchyLevels: WbsCreateHierarchyLevel[] = [];
  spinnerFocusOutCalled: boolean;

  // keep track of where in the wizard we are
  public step;
  public firstStep;
  public lastStep;

  constructor(
    private router: Router,
    private systemWbsesFacade: SystemwbsesFacade,
    private translation: TranslocoService
  ) {
    // current design will be single-panel, just the second one
    this.firstStep = 2;
    this.lastStep = 2;

    this.setStep(this.firstStep);

    this.name = new TextInputLogic();
    this.level = new TextInputLogic();
    //this.title = 1;
    this.wbsCreateURL = '/wbs/create';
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
    if (this.hierarchyLevels.length == 0) {
      this.hierarchyAdd();
    }

    this.systemWbsesFacade.loadAllSystemWbses();
    this.systemWbsesFacade.allSystemWbses$.subscribe(result => {
      // allSystemWbses$ result is an array of all the system top level
      // "hierarchy" wbsTypes, not all the system wbsTypes nor all the system wbses,
      // Probably need to rename some of these things
      //
      if (this.isEstimateWbsType) {
        let allEstimateWbses = result.filter(wbsType => wbsType.wbsTypeClient == WbsTypeClients.estimate);
        this.allWbsHierarchyNames = allEstimateWbses.map(wbsType => wbsType.name);
      } else {
        let allSystemWbses = result.filter(wbsType => wbsType.wbsTypeClient == WbsTypeClients.system);
        this.allWbsHierarchyNames = allSystemWbses.map(wbsType => wbsType.name);
      }

      this.createDefaultWbsHierarchyName();
    });

    this.systemWbsesFacade.getSelectedWbsTypes$.pipe(takeUntil(this.unsubscribe)).subscribe(selectedWbsTypes => {
      if (selectedWbsTypes != null && selectedWbsTypes.length > 0) {
        let parentWbsType = selectedWbsTypes.find(swt => swt.parentWorkBreakDownTypeId == null);

        if (parentWbsType != null) {
          let delay = 0;
          this.systemWbsesFacade.clearSelectedWbsTypes();
          if (this.isAutoGenerateName(parentWbsType.name)) delay = 10000;

          setTimeout(() => this.router.navigate([`/wbs/${parentWbsType.rootWorkBreakDownTypeId}`]), delay);
        }
      }
    });
    this.systemWbsesFacade.error$.subscribe(error => {
      if (error != null && error.status === 409) {
        this.name.errorCode = 'wbsAlreadyExists';
        this.name.focused = true;
      }
    });
  }

  private isAutoGenerateName(name: string): boolean {
    let index = name.indexOf('@');
    if (index > 0) {
      let parts = name.split('@');
      if (parts.length > 1) {
        let afterAmperand = parts[1];
        let char = afterAmperand[0];
        if (char >= '0' && char <= '9') return true;
      }
    }

    return false;
  }

  cancel() {
    if (this.router.url.match(this.wbsCreateURL)) {
      this.router.navigate(['/libraries']);
    }
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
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
    if(this.isEstimateWbsType) {
      wbsTypeDto.wbsTypeClient = WbsTypeClients.estimate;
    }
    // For estimate WBS
    if (this.clientInfo) {
      //wbsTypeDto.wbsTypeClient = this.clientInfo.clientType;
      //wbsTypeDto.clientId = this.clientInfo.clientId;
    }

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
  @Input() isEstimateWbsType: boolean = false;

  createDefaultWbsHierarchyName() {
    let index = 1;

    if (this.allWbsHierarchyNames.length) {
      while (true) {
        let defaultName = this.translation.translate('wbsCL.defaultHierarchyName', { value: index });
        let existData = this.allWbsHierarchyNames.find(wbsHierarchyName => wbsHierarchyName === defaultName);
        if (!existData) {
          this.name.value = defaultName;
          return;
        } else {
          index++;
        }
      }
    } else {
      this.name.value = this.translation.translate('wbsCL.defaultHierarchyName', { value: index });
      return;
    }
  }

  get createButtonDisabled() {
    if (this.step === this.lastStep)
      return this.name.hasError || this.numberOfLevelsLogic.hasError || this.hierarchyLevelHasError || this.isEstimateWbsType;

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

  createNewHierarchyLevel(): WbsCreateHierarchyLevel {
    let hierarchyLevel = new WbsCreateHierarchyLevel();
    let levelIndex = this.hierarchyLevels.length;
    let levelNumberText = (levelIndex + 1).toString();
    hierarchyLevel.name = new TextInputLogic();
    hierarchyLevel.index = levelIndex;
    hierarchyLevel.name.value = this.translation.translate('wbsCL.defaultWbsTypeName', { value: levelIndex + 1 });
    hierarchyLevel.label = this.translation.translate('wbsCL.defaultWbsTypeLabel', { value: levelNumberText });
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
    hierarchyLevel.name.errorCode = hierarchyLevelInUse ? 'wbsHierarchyLevelAlreadyExists' : '';

    if (this.hierarchyLevels.length < this.consts.maxLengths.numberOfHierarchyLevels) {
      this.hierarchyLevels.push(hierarchyLevel);
    } else {
      this.numberOfLevelsLogic.errorCode = 'maximumSupportedLevelsReached';
    }
  }

  hierarchysValidation() {
    if (this.numberOfLevelsLogic.integerValue > this.consts.maxLengths.numberOfHierarchyLevels) {
      this.numberOfLevelsLogic.errorCode = 'maximumSupportedLevelsReached';
    }
  }

  hierarchiesAdd(index: string) {
    //commented this to fix 1553, may be it will use in future
    // if (this.numberOfLevelsLogic.integerValue == 0) {
    //   this.hierarchyLevels = [];
    //   this.numberOfLevelsLogic.setInitialValue(1);
    // }

    if (this.numberOfLevelsLogic.integerValue == 0 || this.numberOfLevelsLogic.value == '') {
      let previousValue = this.hierarchyLevels.length;
      this.numberOfLevelsLogic.setValueDirect(previousValue);
    }
    if (this.numberOfLevelsLogic.integerValue > this.consts.maxLengths.numberOfHierarchyLevels) {
      let previousValue = this.hierarchyLevels.length;
      this.numberOfLevelsLogic.setValueDirect(previousValue);
      this.numberOfLevelsLogic.errorCode = 'maximumSupportedLevelsReached';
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
        hierarchyLevel.name.errorCode = hierarchyLevelInUse ? 'wbsHierarchyLevelAlreadyExists' : '';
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
          (!hl.name.hasError || hl.name.errorCode == 'wbsHierarchyLevelAlreadyExists')
      );

      if (
        hierarchyLevels &&
        hierarchyLevels.length > 0 &&
        hierarchyLevels.filter(hl => hl.name.hasError).length === hierarchyLevels.length
      ) {
        hierarchyLevels[0].name.errorCode = '';
        let i = 1;
        for (; i < hierarchyLevels.length; i++) {
          hierarchyLevels[i].name.errorCode = 'wbsHierarchyLevelAlreadyExists';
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
      this.name.errorCode = 'fieldMustBeFewerChars';
      this.name.errorArgs = { maxLength: this.consts.maxLengths.wbsHierarchyName };
      return false;
    }

    this.name.errorCode = '';
    return true;
  }

  validateNameBlur(): boolean {
    if (!this.name.hasValue || this.name.value.trim() == '') {
      this.name.errorCode = 'fieldIsRequired';
      return false;
    }
    if (this.name.dirty && this.name.value != undefined) {
      let trim = this.name.value.trim();
      // trim = trim.replace(/ +/g, " ");
      if (this.name.value != trim) this.name.value = trim;

      if (this.name.value.length > this.consts.maxLengths.wbsHierarchyName) {
        this.name.errorCode = 'fieldMustBeFewerChars';
        this.name.errorArgs = { maxLength: this.consts.maxLengths.wbsHierarchyName };
        return false;
      }

      if (this.name.value.length > 0 && this.name.value.length < this.consts.minLengths.wbsHierarchyName) {
        this.name.errorCode = 'fieldMustBeMoreChars';
        this.name.errorArgs = { minLength: this.consts.minLengths.wbsHierarchyName };
        return false;
      }

      if (this.name.hasError) return false;
    }

    if (this.allWbsHierarchyNames && this.name.dirty) {
      let nameInUse = this.allWbsHierarchyNames.any(name => name.toLowerCase() === this.name.value.toLowerCase());
      this.name.errorCode = nameInUse ? 'wbsAlreadyExists' : '';
    }
    return true;
  }

  validateHierarchyLevel(index: number, onKey: boolean): boolean {
    this.hierarchyLevels
      .filter(hl => !hl.name.hasError || hl.name.errorCode == 'fieldMustBeFewerChars')
      .forEach(hl => {
        let name = hl.name.value.trim();
        if (name.length > 0 && name.length > this.consts.maxLengths.wbsTypeName) {
          hl.name.errorCode = 'fieldMustBeFewerChars';
          hl.name.errorArgs = { maxLength: this.consts.maxLengths.wbsTypeName };
        } else {
          hl.name.errorCode = '';
        }
      });

    let groupedHierarchyLevel = this.hierarchyLevels
      .filter(hl => hl.name && !(hl.name.errorCode == 'fieldMustBeFewerChars'))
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
            if (!onKey) hl.name.errorCode = 'wbsHierarchyLevelAlreadyExists';
          }
        } else {
          if (hls.filter(hl => hl.name.hasError).length == hls.length) {
            hls[0].name.errorCode = '';
            let i = 0;
            for (i = 1; i < hls.length; i++) {
              if (!onKey) hls[i].name.errorCode = 'wbsHierarchyLevelAlreadyExists';
            }
          }
        }
      } else {
        hls[0].name.errorCode = '';
      }
    });

    return true;
  }

  hierarchyLevelFocusOut(hierarchyLevel: WbsCreateHierarchyLevel) {
    // If the user erases the default value and does not enter their own, set it to the default value upon clicking off the field
    if (!hierarchyLevel.name.hasValue) {
      hierarchyLevel.name.setInitialValue(
        this.translation.translate<string>('wbsCL.defaultWbsTypeName', { value: hierarchyLevel.index + 1 })
      );
      this.validateHierarchyLevel(hierarchyLevel.index, false);
    }
  }

  closePanelOnCancelClick() {
    this.cancelClicked.emit();
  }
}
