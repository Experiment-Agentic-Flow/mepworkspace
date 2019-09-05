import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Key } from 'wijmo/wijmo';
import { BaseInputLogic } from '../../../common/textinput/BaseInputLogic';
import { TextInputLogic, TextInputLogicMode } from '../../../common/textinput/TextInputLogic';
import { PlusMinusTextInputComponent } from '../../../common/PlusMinusTextInputComponent';
import { SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { WbsTypeDto } from 'apps/twineui/src/app/dto/wbstype';
import { FocusHelper } from '../../../utils/focus-helper/focus-helper';
import { TextInputComponent } from '../../../common/textinput/TextInputComponent';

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
  selector: 'hcworkspace-wbs-create',
  templateUrl: './wbs-create.component.html',
  styleUrls: ['./wbs-create.component.scss', '../../../common/textinput/TextInputComponent.css']
})
export class WbsCreateComponent implements OnInit {
  @ViewChild(PlusMinusTextInputComponent, { static: false }) child: PlusMinusTextInputComponent;
  public durationLogic: TextInputLogic;
  public name: TextInputLogic;
  public level: TextInputLogic;
  public title: Number;
  public hierarchyLevel: TextInputLogic;
  public wbsCreateURL: string;
  public focusHelper = new FocusHelper();

  private Id: number;
  private defaultName: string = 'Work Breakdown Structure [{0}]';
  private load: boolean = false;
  private hierarchy: string;
  private hierarchyLevelHasError: boolean;

  wbs: WbsTypeDto[];
  consts = WbsCreationComponentConsts;
  enableOrDisableButtons: boolean = false;
  enableOrDisableRadioButton: boolean = false;
  hierarchyLevels: HierarchyLevel[] = [];
  hierarchyLevelsDto: HierarchyLevelDto[] = [];

  nomenclature = {
    wizard1Title: 'CREATE NEW WORK BREAKDOWN STRUCTURE TABLE',
    wizard2Title: 'DEFINE WORK BREAKDOWN STRUCTURE HIERARCHY',
    createFromTemplate: 'Create From Template',
    templatesOfWorkBreakdownStructures:
      "We've provided some templates of the most common types of Work Breakdown Structures to help get you started. ",
    importWBStable: 'Import Existing WBS Table',
    existingWBS: 'Import existing WBS table definitions and edit the Work Breakdown Structures as needed.',
    createYourOwn: 'Create Your Own',
    controlOfWBS:
      'Want complete control of your Work Breakdown Structure? Then this option is for you - define what your hierarchy looks like',
    createYourOwnWbsHierarchy:
      'To create your own WBS hierarchy, we need to collect some information about the hierarchy you would like to define.'
  };

  constructor(private router: Router, private systemWbsesFacade: SystemwbsesFacade) {
    this.name = new TextInputLogic();
    this.level = new TextInputLogic();
    this.hierarchyLevel = new TextInputLogic();
    this.title = 1;
    this.wbsCreateURL = '/libraries/wbs/create';
    let duration = 1;
    this.durationLogic = new TextInputLogic(TextInputLogicMode.Integer);
    this.durationLogic.value = duration.toString();
    if (this.hierarchyLevels.length == 0) {
      this.hierarchyAdd();
      this.name.validateKey = () => this.validateNameKey();
      this.name.validateBlur = () => this.validateNameBlur();
    }
  }

  ngOnInit() {
    this.systemWbsesFacade.loadAllSystemWbses();
    this.systemWbsesFacade.allSystemWbses$.subscribe(result => {
      var desArray = JSON.parse(JSON.stringify(result));
      this.wbs = desArray;
      this.createWbsName();
    });

    this.systemWbsesFacade.createdId$.subscribe(createdId => {
      if (createdId && this.load) {
        this.router.navigate([`/libraries/wbs/${createdId}`]);
      }
      this.load = true;
    });
    this.systemWbsesFacade.error$.subscribe(error =>{
      if(error !== undefined && error.status === 409){
        this.name.errorCode = 'FieldDataError_WbsAlreadyExists'
        this.name.focused = true;
      }
    })
  }

  cancel() {
    if (this.router.url.match(this.wbsCreateURL)) {
      this.router.navigate(['/libraries']);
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
      this.createWbs();
    }
  }

  createWbs() {
    const wbsTypeDto = new WbsTypeDto();
    wbsTypeDto.name = this.name.value;
    wbsTypeDto.code = '111';

    var wbsCreateCollection = [];
    wbsCreateCollection.push(wbsTypeDto);

    this.hierarchyLevels.forEach(hLevel => {
      var hierarchyLevelDto = new HierarchyLevelDto();
      hierarchyLevelDto.name = hLevel.name.value;
      hierarchyLevelDto.code = hLevel.code;

      this.hierarchyLevelsDto.push(hierarchyLevelDto);
    });

    this.hierarchyLevelsDto.forEach(h => wbsCreateCollection.push(h));

    // this.systemWbsesFacade.error$.subscribe(error => {
    //   if(error !==undefined && error.status === 409){
    //     this.name.errorCode = 'FieldDataError_CostLibraryAlreadyExists'
    //   }
    // })

    this.systemWbsesFacade.createWbs(wbsCreateCollection);
  }

  createWbsName() {
    this.Id = 1;

    if (this.wbs) {
      while (true) {
        var existData = this.wbs.find(x => x.name === this.defaultName.format(this.Id.toString()));
        if (!existData) {
          this.name.value = this.defaultName.format(this.Id.toString());
          return;
        } else {
          this.Id++;
        }
      }
    } else {
      this.name.value = this.defaultName.format(this.Id.toString());
      return;
    }
  }

  get createButtonDisabled() {
    if (this.step === 2) return this.step2Disabled;
    return false;
  }

  get step2Disabled() {
    return this.name.hasError || this.durationLogic.hasError || this.hierarchyLevelHasError;
  }

  get textInputDisabled() {
    this.hierarchyLevels.forEach(n => {
      if (n.name.hasError) {
        this.hierarchyLevelHasError = n.name.hasError;
        return true;
      } else {
        this.hierarchyLevelHasError = false;
        return false;
      }
    });

    if (this.hierarchyLevelHasError) {
      return true;
    } else {
      return false;
    }
  }

  hierarchyAdd() {
    var hierarchy = new HierarchyLevel();
    hierarchy.name = new TextInputLogic();
    hierarchy.id = this.hierarchyLevels.length + 1;
    hierarchy.name.value = 'Level ' + hierarchy.id;
    hierarchy.label = 'Hierarchy Level ' + hierarchy.id;
    hierarchy.code = 'code' + hierarchy.id;
    hierarchy.name.validateKey = () => this.validateHierarchyLevel();

    hierarchy.name.validateBlur = () => this.validateHierarchyLevel();
    let hierarchyLevelInUse = this.hierarchyLevels.any(
      p => p.name.value.toLowerCase() === hierarchy.name.value.toLowerCase()
    );
    hierarchy.name.errorCode = hierarchyLevelInUse ? 'FieldDataError_WbsHierarchyLevelAlreadyExists' : '';

    if (this.hierarchyLevels.length < 7) {
      this.hierarchyLevels.push(hierarchy);
    } else {
      this.durationLogic.errorCode = 'FieldDataError_MaximumSupportedLevelsReached';
    }
  }

  hierarchysValidation() {
    if (Number.parseInt(this.durationLogic.value) > 7) {
      this.durationLogic.errorCode = 'FieldDataError_MaximumSupportedLevelsReached';
    }
  }

  hierarchysAdd(index: string) {
    if (Number.parseInt(this.durationLogic.value) == 0) {
      this.hierarchyLevels = [];
      this.durationLogic.value = '1';
    }
    if (this.durationLogic.value == '') {
      let previousValue = this.hierarchyLevels.length.toString();
      this.durationLogic.value = previousValue;
    }
    if (Number.parseInt(this.durationLogic.value) > 7) {
      let previousValue = this.hierarchyLevels.length.toString();
      this.durationLogic.value = previousValue;
      this.durationLogic.errorCode = 'FieldDataError_MaximumSupportedLevelsReached';
    }
    if (Number.parseInt(this.durationLogic.value) > 0) {
      this.durationLogic.errorCode = '';
    }

    if (Number.parseInt(this.durationLogic.value) > this.hierarchyLevels.length)
      for (var ip = 1; ip <= Number.parseInt(this.durationLogic.value) - this.hierarchyLevels.length; ip + length) {
        var hierarchy = new HierarchyLevel();
        hierarchy.name = new TextInputLogic();
        hierarchy.id = this.hierarchyLevels.length + 1;
        hierarchy.name.value = 'Level ' + hierarchy.id;
        hierarchy.label = 'Hierarchy Level ' + hierarchy.id;
        hierarchy.code = 'code' + hierarchy.id;
        hierarchy.name.validateKey = () => this.validateHierarchyLevel();

        hierarchy.name.validateBlur = () => this.validateHierarchyLevel();
        let hierarchyLevelInUse = this.hierarchyLevels.any(
          p => p.name.value.toLowerCase() === hierarchy.name.value.toLowerCase()
        );
        hierarchy.name.errorCode = hierarchyLevelInUse ? 'FieldDataError_WbsHierarchyLevelAlreadyExists' : '';

        this.hierarchyLevels.push(hierarchy);
      }
    else var length = this.hierarchyLevels.length;
    for (var ip = 1; ip <= length - Number.parseInt(this.durationLogic.value); ip++) {
      this.hierarchyLevels.pop();
    }
  }

  hierarchyRemove() {
    var hierarchyLength = this.hierarchyLevels.length - 1;
    if (hierarchyLength !== 0) {
      this.hierarchyLevels.pop();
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

    if (this.wbs && this.name.dirty) {
      let nameInUse = this.wbs.any(p => p.name.toLowerCase() === this.name.value.toLowerCase());
      this.name.errorCode = nameInUse ? 'FieldDataError_WbsAlreadyExists' : '';
    }
    return true;
  }

  onSelect(text: TextInputComponent) {
    this.hierarchy = text.id;
    this.hierarchyLevel = text.textInput;
  }

  validateHierarchy(): void {
    let found = false;
    for (let i = 0; i < this.hierarchyLevels.length; i++) {
      found = false;
      for (let j = 0; j < this.hierarchyLevels.length; j++) {
        if (
          i !== j &&
          this.hierarchyLevels[i].name.value.toLowerCase() === this.hierarchyLevels[j].name.value.toLowerCase()
        ) {
          if (!this.hierarchyLevels[j].name.focused)
            this.hierarchyLevels[j].name.errorCode = 'FieldDataError_WbsHierarchyLevelAlreadyExists';
          found = true;
        }
      }
      if (!found) this.hierarchyLevels[i].name.errorCode = '';
    }
  }
  validateHierarchyLevel(): boolean {
    let found = false;
    for (let i = 0; i < this.hierarchyLevels.length; i++) {
      found = false;
      // Max Length validation
      if (this.hierarchyLevels[i].name.value.length > this.consts.maxLengths.hierarchyLevelName) {
        this.hierarchyLevels[i].name.errorCode = 'FieldDataError_FieldMustBeFewerChars';
        this.hierarchyLevels[i].name.errorArgs = { maxLength: this.consts.maxLengths.hierarchyLevelName };
        return false;
      }
      if (!found) this.hierarchyLevels[i].name.errorCode = '';
    }
    for (let i = 0; i < this.hierarchyLevels.length; i++) {
      if (found) break;
      for (let j = 0; j < this.hierarchyLevels.length; j++) {
        let selectedLevelName = this.hierarchyLevel.value;

        let selectedLevel = this.hierarchyLevels.find(
          n => n.name.value === selectedLevelName && n.name.borderBottom === BaseInputLogic.errorBorderBottom
        );
        let selectedIndex = this.hierarchyLevels.indexOf(selectedLevel);
        if (
          i !== j &&
          this.hierarchyLevels[i].name.value.toLowerCase() === this.hierarchyLevels[j].name.value.toLowerCase()
        ) {
          this.hierarchyLevels[selectedIndex].name.errorCode = 'FieldDataError_WbsHierarchyLevelAlreadyExists';

          //It may be used in future
          // this.focusHelper.requestFocusOnId(this.hierarchyLevels[j].id.toString());
          // this.focusHelper.setFocusOnPendingId();
          // this.hierarchyLevels[j].name.focused=true;
          found = true;
          break;
        }
      }
    }
    if (found) {
      return false;
    }
    return false;
  }

  validatehierarchyOnBlur(): boolean {
    if (this.hierarchyLevel.hasError) {
      this.hierarchyLevel.focused = true;
      return false;
    }
  }

  hierarchyLevelFocusOut() {
    // If the user erases the default value and does not enter their own, set it to the default value upon clicking off the field
    for (let i = 0; i < this.hierarchyLevels.length; i++) {
      if (this.hierarchyLevels[i].name.dirty && this.hierarchyLevels[i].name.value != undefined) {
        let trim = this.hierarchyLevels[i].name.value.trim();
        if (this.hierarchyLevels[i].name.value != trim) this.hierarchyLevels[i].name.value = trim;

        if (!this.hierarchyLevels[i].name.value) {
          this.hierarchyLevels[i].name.value = 'Level ' + this.hierarchyLevels[i].id;
        }
      }
    }
  }
}

export class HierarchyLevel {
  name: TextInputLogic;
  id: number;
  label: string;
  code: string;
}

export class HierarchyLevelDto {
  name: string;
  id: number;
  label: number;
  code: string;
}
