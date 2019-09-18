import { Component, Input, ViewChild } from '@angular/core';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { HierarchyLevel, WbsCreationComponentConsts } from '../wbs-settings.component';
import { TextInputComponent } from 'libs/twine-libraries/src/lib/common/textinput/TextInputComponent';

@Component({
  selector: 'hcworkspace-wbssettingslevel',
  templateUrl: './wbs-settings-level.component.html',
  styleUrls: ['./wbs-settings-level.component.scss']
})
export class WbsSettingsLevelComponent {
  @Input('hierarchyLevel') set setHierarchyLevel(value: HierarchyLevel) {
    if (value) {
      this.hierarchyLevel = value;
      this.hierarchyLevel.nameLogic.validateKey = () => this.validateHierarchyLevelKey();
      this.hierarchyLevel.nameLogic.validateBlur = () => this.validateHierarchyLevelBlur();
    }
  }
  @Input('hierarchyLevels') hierarchyLevels: HierarchyLevel[];
  @Input() disabled: boolean;

  @ViewChild("textInput", { static: false }) textInput: TextInputComponent;

  public hierarchyLevel: HierarchyLevel;

  consts = WbsCreationComponentConsts;

  constructor(private systemWbsesFacade: SystemwbsesFacade) {
  }

  changeHierarchyName() {
    if (this.hierarchyLevel.nameLogic.hasValue && this.hierarchyLevel.nameLogic.hasChanges && !this.hierarchyLevel.nameLogic.hasError) {
      const patch = new JsonPatch();
      patch.replace('/name', this.hierarchyLevel.name);
      this.systemWbsesFacade.updateWbsType(this.hierarchyLevel.id, patch);
    }
  }

  validateHierarchyLevelKey(): boolean {
    if (this.hierarchyLevel.nameLogic.hasValue && this.hierarchyLevel.name.length > this.consts.maxLengths.hierarchyLevelName) {
      this.hierarchyLevel.nameLogic.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.hierarchyLevel.nameLogic.errorArgs = { maxLength: this.consts.maxLengths.hierarchyLevelName }
      return false;
    }

    this.hierarchyLevel.nameLogic.errorCode = '';
    return true;
  }

  validateHierarchyLevelBlur(): boolean {
    this.hierarchyLevel.nameLogic.setValueDirect(this.hierarchyLevel.name || '');
    
    if (!this.disabled && this.hierarchyLevel.nameLogic.hasValue && this.hierarchyLevels.any(level => level.id !== this.hierarchyLevel.id && level.name.toLowerCase() === this.hierarchyLevel.name.toLowerCase())) {
      this.hierarchyLevel.nameLogic.errorCode = 'FieldDataError_WbsHierarchyLevelAlreadyExists';
    }

    return !this.hierarchyLevel.nameLogic.hasError;
  }

  hierarchyLevelFocusOut(event) {
    if (!this.hierarchyLevel.nameLogic.hasValue) {
      this.hierarchyLevel.nameLogic.setValueDirect("Level " + this.hierarchyLevel.levelNo);
      this.validateHierarchyLevelBlur()
      if (this.hierarchyLevel.nameLogic.hasError) {
        this.textInput.input.nativeElement.focus();
      }
    }
  }

  changeHierarchyName() {
    if (this.hierarchyName.hasChanges) {
      const patch = new JsonPatch();
      patch.replace('/name', this.hierarchyName.value.trim());
      this.systemWbsesFacade.updateWbsType(this.hierarchyLevel.id, patch);
    }
  }
}
