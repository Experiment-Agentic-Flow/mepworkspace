import {
  Component,
  OnInit,
  ViewChild,
  Input,
  AfterViewInit,
  AfterViewChecked,
  Output,
  EventEmitter,
  OnDestroy
} from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { WbsCreateHierarchyLevel, WbsCreationComponentConsts, WbsTypeClients, WbsTypeDto, WbsTypeService  } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
//import { SystemwbsesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { KeyboardEventKey, PlusMinusTextInputComponent, TextInputLogic, TextInputLogicMode } from '@hcworkspace/ecui/ui-common';
import { ChangeType, FieldUtils, FocusHelper, FormatParse, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { WbsHierarchyNotifier } from "../wbs/wbs.component";

export class WbsClientInfo { 
  constructor(public clientType: WbsTypeClients, public clientId: string, public caller: string) {}
}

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
  selector: 'twineworkspace-wbs-create',
  templateUrl: './wbs-create.component.html',
  styleUrls: ['./wbs-create.component.scss'],
  host: {
    '(document:keyup)': 'onKeyUp($event)'
  }
})
export class WbsCreateComponent implements OnInit, AfterViewInit, AfterViewChecked, OnDestroy {
  @ViewChild(PlusMinusTextInputComponent) child: PlusMinusTextInputComponent;
  // To be set by estimate component; see if this component can be changed w/ minimum effort for embedding in the side panel
  // TODO: Move it to WBS setting component if it's going to support creating estmate WBSes
  @Input() wbsClientInfo: WbsClientInfo;
  @Input() notVisible = false;
  @Input() noRouting = false;
  @Output() cancelClicked = new EventEmitter();
  @Output() createClicked = new EventEmitter<{wbsTypeId: string, caller: string}>();

  public numberOfLevelsLogic: TextInputLogic;
  public nameLogic: TextInputLogic;
  //public levelLogic: TextInputLogic;
  //public title: Number;
  public wbsCreateURL: string;
  public focusHelper = new FocusHelper();
  public allowFlat = false;
  public createHierarchyOfWbsTypes = true;
  private unsubscribe = new Subject<void>();

  allWbsHierarchyNames: string[];
  allSystemHierarchyNames: string[];
  allEstimateHierarchyNames: string[];
  consts = WbsCreationComponentConsts;
  enableOrDisableButtons = false;
  enableOrDisableRadioButton = false;
  hierarchyLevels: WbsCreateHierarchyLevel[] = [];
  spinnerFocusOutCalled: boolean;
  private translationLanguageChanged: TranslationLanguageChanged;
  wbsCreateInfo = '';

  // keep track of where in the wizard we are
  public step;
  public firstStep;
  public lastStep;

  constructor(
    private router: Router,
    //private systemWbsesFacade: SystemwbsesFacade,
    private wbsHierarchyNotifier: WbsHierarchyNotifier,    
    private wbsTypeService: WbsTypeService,
    private translation: TranslocoService
  ) {
    // current design will be single-panel, just the second one
    this.firstStep = 2;
    this.lastStep = 2;

    this.setStep(this.firstStep);

    this.nameLogic = new TextInputLogic();
    //this.levelLogic = new TextInputLogic();
    //this.title = 1;
    this.wbsCreateURL = '/wbs/create';
    this.numberOfLevelsLogic = new TextInputLogic(TextInputLogicMode.Integer);
    this.numberOfLevelsLogic.setInitialValue(1);
    this.numberOfLevelsLogic.numberMinimumValue = 1;
    this.numberOfLevelsLogic.numberMaximumValue = this.consts.maxLengths.numberOfHierarchyLevels;

    this.nameLogic.validateKey = () => this.validateNameKey();
    this.nameLogic.validateBlur = () => this.validateNameBlur();
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
  }

  ngAfterViewInit() {
    this.initializePanelFocus();
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  ngOnInit() {
    if (this.hierarchyLevels.length === 0) {
      this.hierarchyAdd();
    }

    //this.systemWbsesFacade.loadAllSystemWbses();
    //this.systemWbsesFacade.allSystemWbses$.subscribe(result => {
      // allSystemWbses$ result is an array of all the system top level
      // "hierarchy" wbsTypes, not all the system wbsTypes nor all the system wbses,
      // Probably need to rename some of these things
      //
    this.wbsTypeService.getWbsTypes().subscribe(result => {
      result = result ? result.filter(wbsTypeDto => WbsTypeDto.isHierarchyWbsType(wbsTypeDto)) : [];

      if (this.wbsClientInfo) {
        this.allEstimateHierarchyNames = result.filter(wbsType => wbsType.wbsTypeClient === WbsTypeClients.estimate && wbsType.clientId === this.wbsClientInfo.clientId).map(w => w.name);
        
        if (this.wbsClientInfo.caller === 'estimate-wbs') {
          const type = this.translation.translate('wbsCreationWizard.wbsHierarchy');
          this.wbsCreateInfo = this.translation.translate('wbsCreationWizard.wbsCreateInfo', { type, level: '' });
        } else {
          const type = this.translation.translate('wbsCreationWizard.alternateTable');
          const level = this.translation.translate(`estimates.estimate.alternate.${this.wbsClientInfo.clientType === WbsTypeClients.estimate ? 'estimateLevel' : 'systemLevel'}`);
          this.wbsCreateInfo = this.translation.translate('wbsCreationWizard.wbsCreateInfo', { type, level: level + ' ' });
        }
      } else {
        const type = this.translation.translate('wbsCreationWizard.wbsHierarchy');
        this.wbsCreateInfo = this.translation.translate('wbsCreationWizard.wbsCreateInfo', { type, level: '' });
      }

      this.allWbsHierarchyNames = result.map(wbsType => wbsType.name);
      this.allSystemHierarchyNames = result.filter(wbsType => wbsType.wbsTypeClient === WbsTypeClients.system).map(w => w.name);

      //this.createDefaultWbsHierarchyName();
    });
/*
    this.systemWbsesFacade.getSelectedWbsTypes$.pipe(takeUntil(this.unsubscribe)).subscribe(selectedWbsTypes => {
      if (selectedWbsTypes != null && selectedWbsTypes.length > 0) {
        const parentWbsType = selectedWbsTypes.find(swt => swt.parentWorkBreakDownTypeId == undefined);
        const caller = this.wbsClientInfo?.caller ?? "";

        if (parentWbsType != null) {
          let delay = 0;
          this.systemWbsesFacade.clearSelectedWbsTypes();
          if (this.isAutoGenerateName(parentWbsType.name)) 
            delay = 10000;

          if (this.createClicked)
            this.createClicked.emit({wbsTypeId: parentWbsType.rootWorkBreakDownTypeId, caller: caller});

          if ( ! this.noRouting) {
            const url = `/wbs/${parentWbsType.rootWorkBreakDownTypeId}`;
            setTimeout(() => this.router.navigate([url]), delay);
          }
        }
      }
    });

    this.systemWbsesFacade.error$.subscribe(error => {
      if (error != null && error.status === 409) {
        this.nameLogic.errorCode = 'wbsAlreadyExists';
        this.nameLogic.focused = true;
      }
    });
*/
  }

  wbsTypesWereCreated(selectedWbsTypes: WbsTypeDto[]) {
    if (selectedWbsTypes != undefined && selectedWbsTypes.length > 0) {
      const parentWbsType = selectedWbsTypes.find(dto => WbsTypeDto.isHierarchyWbsType(dto));
      const caller = this.wbsClientInfo?.caller ?? "";

      if (parentWbsType != undefined) {
        let delay = 0;
        //this.systemWbsesFacade.clearSelectedWbsTypes();
        //if (this.isAutoGenerateName(parentWbsType.name)) 
        //  delay = 10000;

        // this is how other can listen in on creation
        this.wbsHierarchyNotifier.itemsUpdated.emit({wbsHierarchyId: parentWbsType.id, changeType: ChangeType.Add});

        if (this.createClicked) {
          // emit to parent component 
          this.createClicked.emit({wbsTypeId: parentWbsType.rootWorkBreakDownTypeId, caller: caller});
        }

        if ( ! this.noRouting) {
          const url = `/wbs/${parentWbsType.rootWorkBreakDownTypeId}`;
          setTimeout(() => this.router.navigate([url]), delay);
        }
      }
    }
  }

  // private isAutoGenerateName(name: string): boolean {
  //   const index = name.indexOf('@');
  //   if (index > 0) {
  //     const parts = name.split('@');
  //     if (parts.length > 1) {
  //       const afterAmperand = parts[1];
  //       const char = afterAmperand[0];
  //       if (char >= '0' && char <= '9') 
  //         return true;
  //     }
  //   }

  //   return false;
  // }

  cancel() {
    if (this.router.url.match(this.wbsCreateURL)) {
      this.router.navigate(['/libraries']);
    }
  }

  languageChanged() {
    this.numberOfLevelsLogic.localeChanged();
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this.translationLanguageChanged.destroy();
  }

  public onKeyUp(event: KeyboardEvent) {
    switch (event.key) {
      case KeyboardEventKey.Escape:
        this.cancel();
        break;
    }
  }

  onTabKeyEscape(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.cancel();
    }
  }

  onTabKeyEsc(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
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
    let forceOnline = this.wbsClientInfo != undefined && this.wbsClientInfo.caller === 'alternate';
    const wbsTypeDto = new WbsTypeDto();

    wbsTypeDto.name = this.nameLogic.value;
    wbsTypeDto.code = wbsTypeDto.name.toIdentifier();
    wbsTypeDto.isOnline = forceOnline;

    const copyClient = this.wbsClientInfo && (
      this.wbsClientInfo.caller === 'estimate-wbs'  // For estimate WBS
      || this.wbsClientInfo.clientType === WbsTypeClients.estimate  // For estimate level alternate 
    );

    if (copyClient) {
      wbsTypeDto.wbsTypeClient = this.wbsClientInfo.clientType;
      wbsTypeDto.clientId = this.wbsClientInfo.clientId;
    }

    const wbsCreateCollection = [];
    wbsCreateCollection.push(wbsTypeDto);

    const dtos: WbsTypeDto[] = [];
    const wbsHierarchyCode = wbsTypeDto.code;
    let index = 0;
    this.hierarchyLevels.forEach(hLevel => {
      const dto = new WbsTypeDto();
      
      // one based codes, eg. "Uniformat#1" is the first level wbsType code
      ++index;
      
      dto.name = hLevel.nameLogic.value;
      dto.code = wbsHierarchyCode + "#" + index.toString();
      dto.isOnline = forceOnline;

      if (copyClient) {
        dto.wbsTypeClient = this.wbsClientInfo.clientType;
        dto.clientId = this.wbsClientInfo.clientId;
      }

      dtos.push(dto);
    });

    dtos.forEach(dto => wbsCreateCollection.push(dto));

    //this.systemWbsesFacade.createWbs(wbsCreateCollection);
    this.wbsTypeService.addHierarchy(wbsCreateCollection).subscribe(result => {
      this.wbsTypesWereCreated(result);
    }, 
    error => {
      this.wbsTypesCreationError(error);
    });
  }

  wbsTypesCreationError(error) {
    if (error != undefined && error.status === 409) {
      this.nameLogic.errorCode = 'wbsAlreadyExists';
      this.nameLogic.focused = true;
    }
  }

  // createDefaultWbsHierarchyName() {
  //   const alternate = this.wbsClientInfo && this.wbsClientInfo.caller === 'alternate';
  //   const alternateNameFallback = "Alternate [{{value}}]";
  //   const wbsNameFallback = "Work Breakdown Structure [{{value}}]";
  //   let index = 1;
  //   let defaultHierNameKey = 'wbsCreationWizard.defaultHierarchyName';
  //   if (alternate) {
  //     defaultHierNameKey = 'wbsCreationWizard.defaultAlternateName';
  //   }

  //   if (this.allWbsHierarchyNames.length) {
  //     while (true) {
  //       let defaultName = this.translation.translate(defaultHierNameKey, { value: index });
  //       if (defaultName.endsWith(defaultHierNameKey))
  //           defaultName = (alternate ? alternateNameFallback : wbsNameFallback).replace("{{value}}", index.toString());

  //       const existData = this.allWbsHierarchyNames.find(wbsHierarchyName => wbsHierarchyName === defaultName);
  //       if (!existData) {
  //         this.nameLogic.value = defaultName;
  //         return;
  //       } else {
  //         index++;
  //       }
  //     }
  //   } else {
  //     let defaultName = this.translation.translate(defaultHierNameKey, { value: index });
  //     if (defaultName.endsWith(defaultHierNameKey))
  //       defaultName = (alternate ? alternateNameFallback : wbsNameFallback).replace("{{value}}", index.toString());

  //     this.nameLogic.value = defaultName;
  //     return;
  //   }
  // }

  get createButtonDisabled() {
    if (this.step === this.lastStep)
      return ! this.nameLogic.hasValue || this.nameLogic.hasError || this.numberOfLevelsLogic.hasError || this.hierarchyLevelHasError;

    return false;
  }

  get nextButtonDisabled() {
    return this.nameLogic.hasError || this.numberOfLevelsLogic.hasError || this.hierarchyLevelHasError;
  }

  get stepIndicator(): StepIndicators {
    const numberOfSteps = this.lastStep - this.firstStep + 1;

    if (numberOfSteps === 2) {
      if (this.step === 1) return StepIndicators.step1of2;
      if (this.step === 2) return StepIndicators.step2of2;
    } else if (numberOfSteps === 3) {
      if (this.step === 1) return StepIndicators.step1of3;
      if (this.step === 2) return StepIndicators.step2of3;
      if (this.step === 3) return StepIndicators.step3of3;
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
    return this.step === this.lastStep;
  }

  get showingCreateFromOptions(): boolean {
    return this.step === 1;
  }

  get showingDefineWbsHierarchy(): boolean {
    return this.step === 2 && this.createHierarchyOfWbsTypes;
  }

  get showingDefineWbsTypes(): boolean {
    return (this.allowFlat && this.step === 3) || this.step === 2;
  }

  // These are for a future mode where flat table creation is supported
  get showingRadioOptions(): boolean {
    return this.allowFlat && this.step === 2;
  }

  get showingDefineWbsTypesSingle(): boolean {
    return this.step === 3 && this.hierarchyLevels.length === 1;
  }

  get showingDefineWbsTypesHierarchical(): boolean {
    return this.step === 3 && this.hierarchyLevels.length > 1;
  }

  public setCreatingSingle(): void {
    this.createHierarchyOfWbsTypes = false;
    this.numberOfLevelsLogic.setValueDirect(1);
    while (this.hierarchyLevels.length > 1) 
      this.hierarchyRemove();
  }

  public setCreatingHierarchy(): void {
    this.createHierarchyOfWbsTypes = true;
  }

  // manage the definitipon of the wbsTypes

  get hierarchyLevelHasError() {
    return this.hierarchyLevels.any(hl => hl.nameLogic.hasError);
  }

  createNewHierarchyLevel(): WbsCreateHierarchyLevel {
    const hierarchyLevel = new WbsCreateHierarchyLevel();
    const levelIndex = this.hierarchyLevels.length;
    const levelNumberText = FormatParse.getFormattedNumberText(levelIndex + 1, '');
    hierarchyLevel.nameLogic = new TextInputLogic();
    hierarchyLevel.index = levelIndex;
    hierarchyLevel.nameLogic.value = this.translation.translate('wbsCreationWizard.defaultWbsTypeName', { value: levelIndex + 1 });
    hierarchyLevel.label = this.translation.translate('wbsCreationWizard.defaultWbsTypeLabel', { value: levelNumberText });
    hierarchyLevel.nameLogic.validateKey = () => this.validateHierarchyLevel(hierarchyLevel.index, true);
    hierarchyLevel.nameLogic.validateBlur = () => this.validateHierarchyLevel(hierarchyLevel.index, false);

    return hierarchyLevel;
  }

  hierarchyAdd() {
    if (this.spinnerFocusOutCalled === true) {
      const previousValue = FormatParse.getFormattedNumberText(this.hierarchyLevels.length, '');
      this.numberOfLevelsLogic.value = previousValue;
      this.spinnerFocusOutCalled = false;
      return;
    }
    const hierarchyLevel = this.createNewHierarchyLevel();
    const hierarchyLevelInUse = this.hierarchyLevels.any(
      p => FieldUtils.sameLocaleLowerCase(p.nameLogic.value, hierarchyLevel.nameLogic.value)
    );
    hierarchyLevel.nameLogic.errorCode = hierarchyLevelInUse ? 'wbsHierarchyLevelAlreadyExists' : '';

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

    if (this.numberOfLevelsLogic.integerValue === 0 || this.numberOfLevelsLogic.value === '') {
      const previousValue = this.hierarchyLevels.length;
      this.numberOfLevelsLogic.setValueDirect(previousValue);
    }
    if (this.numberOfLevelsLogic.integerValue > this.consts.maxLengths.numberOfHierarchyLevels) {
      const previousValue = this.hierarchyLevels.length;
      this.numberOfLevelsLogic.setValueDirect(previousValue);
      this.numberOfLevelsLogic.errorCode = 'maximumSupportedLevelsReached';
      this.spinnerFocusOutCalled = true;
    }
    if (this.numberOfLevelsLogic.integerValue > 0) {
      this.numberOfLevelsLogic.errorCode = '';
    }

    if (this.numberOfLevelsLogic.integerValue > this.hierarchyLevels.length) {
      for (const ip = 1; ip <= this.numberOfLevelsLogic.integerValue - this.hierarchyLevels.length; ip + length) {
        const hierarchyLevel = this.createNewHierarchyLevel();
        const hierarchyLevelInUse = this.hierarchyLevels.any(
          p => FieldUtils.sameLocaleLowerCase(p.nameLogic.value, hierarchyLevel.nameLogic.value)
        );
        hierarchyLevel.nameLogic.errorCode = hierarchyLevelInUse ? 'wbsHierarchyLevelAlreadyExists' : '';
        this.hierarchyLevels.push(hierarchyLevel);
      }
    } else {
      const length = this.hierarchyLevels.length;
      for (let ip = 1; ip <= length - this.numberOfLevelsLogic.integerValue; ip++) {
        this.hierarchyLevels.pop();
      }
    }
  }

  hierarchyRemove() {
    if (this.spinnerFocusOutCalled === true) {
      const previousValue = FormatParse.getFormattedNumberText(this.hierarchyLevels.length, '');
      this.numberOfLevelsLogic.value = previousValue;
      this.spinnerFocusOutCalled = false;
      return;
    }
    if (this.hierarchyLevels.length > 1) {
      const hierarchyLevel = this.hierarchyLevels.pop();
      const hierarchyLevels = this.hierarchyLevels.filter(
        hl => FieldUtils.sameLocaleLowerCase(hl.nameLogic.value.trim(), hierarchyLevel.nameLogic.value.trim()) &&
          (!hl.nameLogic.hasError || hl.nameLogic.errorCode === 'wbsHierarchyLevelAlreadyExists')
      );

      if (
        hierarchyLevels &&
        hierarchyLevels.length > 0 &&
        hierarchyLevels.filter(hl => hl.nameLogic.hasError).length === hierarchyLevels.length
      ) {
        hierarchyLevels[0].nameLogic.errorCode = '';
        let i = 1;
        for (; i < hierarchyLevels.length; i++) {
          hierarchyLevels[i].nameLogic.errorCode = 'wbsHierarchyLevelAlreadyExists';
        }
      }
    }
  }

  onKeyHierarchyAdd(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.hierarchyAdd();
    }
  }

  onKeyHierarchyRemove(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.hierarchyRemove();
    }
  }

  validateNameKey(): boolean {
    if (this.nameLogic.value.length > this.consts.maxLengths.wbsHierarchyName) {
      this.nameLogic.errorCode = 'fieldMustBeFewerChars';
      this.nameLogic.errorArgs = { maxLength: this.consts.maxLengths.wbsHierarchyName };
      return false;
    }

    this.nameLogic.errorCode = '';
    return true;
  }

  validateNameBlur(): boolean {
    if (!this.nameLogic.hasValue || this.nameLogic.value.trim() === '') {
      this.nameLogic.errorCode = 'fieldIsRequired';
      return false;
    }
    if (this.nameLogic.dirty && this.nameLogic.value !== undefined) {
      const trim = this.nameLogic.value.trim();
      // trim = trim.replace(/ +/g, " ");
      if (this.nameLogic.value !== trim) 
        this.nameLogic.value = trim;

      if (this.nameLogic.value.length > this.consts.maxLengths.wbsHierarchyName) {
        this.nameLogic.errorCode = 'fieldMustBeFewerChars';
        this.nameLogic.errorArgs = { maxLength: this.consts.maxLengths.wbsHierarchyName };
        return false;
      }

      if (this.nameLogic.value.length > 0 && this.nameLogic.value.length < this.consts.minLengths.wbsHierarchyName) {
        this.nameLogic.errorCode = 'fieldMustBeMoreChars';
        this.nameLogic.errorArgs = { minLength: this.consts.minLengths.wbsHierarchyName };
        return false;
      }

      if (this.nameLogic.hasError) 
        return false;
    }

    if (this.allEstimateHierarchyNames && this.nameLogic.dirty) {
      const estimateNameInUse = this.allEstimateHierarchyNames.any(name => FieldUtils.sameLocaleLowerCase(name, this.nameLogic.value));
      const systemNameInUse = this.allSystemHierarchyNames.any(name => FieldUtils.sameLocaleLowerCase(name, this.nameLogic.value));
      
      this.nameLogic.errorCode = estimateNameInUse || systemNameInUse ? "wbsAlreadyExists" : "";

    } else if (this.allWbsHierarchyNames && this.nameLogic.dirty) {
      const nameInUse = this.allWbsHierarchyNames.any(name => FieldUtils.sameLocaleLowerCase(name, this.nameLogic.value));
      this.nameLogic.errorCode = nameInUse ? "wbsAlreadyExists" : "";
    }

    return true;
  }

  validateHierarchyLevel(index: number, onKey: boolean): boolean {
    this.hierarchyLevels
      .filter(hl => !hl.nameLogic.hasError || hl.nameLogic.errorCode === 'fieldMustBeFewerChars')
      .forEach(hl => {
        const name = hl.nameLogic.value.trim();
        if (name.length > 0 && name.length > this.consts.maxLengths.wbsTypeName) {
          hl.nameLogic.errorCode = 'fieldMustBeFewerChars';
          hl.nameLogic.errorArgs = { maxLength: this.consts.maxLengths.wbsTypeName };
        } else {
          hl.nameLogic.errorCode = '';
        }
      });

      const groupedHierarchyLevel = this.hierarchyLevels
      .filter(hl => hl.nameLogic && !(hl.nameLogic.errorCode === 'fieldMustBeFewerChars'))
      .reduce((r, a) => {
        const lower = FieldUtils.toLocaleLowerCase(a.nameLogic.value).trim();
        r[lower] = r[lower] || [];
        r[lower].push(a);
        return r;
      }, Object.create(null));

    Object.keys(groupedHierarchyLevel).forEach(key => {
      const hls = groupedHierarchyLevel[key];

      if (hls.length > 1) {
        const hl = hls.find(hl => hl.index === index);

        if (hl && !hl.nameLogic.hasError) {
          if (hls.filter(hl => hl.nameLogic.hasError).length < hls.length - 1) {
            if (!onKey) 
              hl.nameLogic.errorCode = 'wbsHierarchyLevelAlreadyExists';
          }
        } else {
          if (hls.filter(hl => hl.nameLogic.hasError).length === hls.length) {
            hls[0].nameLogic.errorCode = '';
            let i = 0;
            for (i = 1; i < hls.length; i++) {
              if (!onKey) 
                hls[i].nameLogic.errorCode = 'wbsHierarchyLevelAlreadyExists';
            }
          }
        }
      } else {
        hls[0].nameLogic.errorCode = '';
      }
    });

    return true;
  }

  hierarchyLevelFocusOut(hierarchyLevel: WbsCreateHierarchyLevel) {
    // If the user erases the default value and does not enter their own, set it to the default value upon clicking off the field
    if (!hierarchyLevel.nameLogic.hasValue) {
      hierarchyLevel.nameLogic.setInitialValue(
        this.translation.translate<string>('wbsCreationWizard.defaultWbsTypeName', { value: hierarchyLevel.index + 1 })
      );
      this.validateHierarchyLevel(hierarchyLevel.index, false);
    }
  }

  closePanelOnCancelClick() {
    this.cancelClicked.emit();
  }
}
