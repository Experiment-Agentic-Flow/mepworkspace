import { Component, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { HierarchyLevel } from '../wbs-settings.component';
import { TextInputComponent } from 'libs/twine-libraries/src/lib/common/textinput/TextInputComponent';
import { WbsHierarchyDto } from 'apps/twineui/src/app/dto/wbshierarchy';
import { WbsTypeDto } from 'apps/twineui/src/app/dto/wbstype';
import { WbsCreationComponentConsts } from '../../../costlibraries/wbs-create/wbs-create.component';
import { TranslocoService } from '@ngneat/transloco';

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

  @ViewChild('textInput', { static: false }) textInput: TextInputComponent;
  @Output() saveHierarchy = new EventEmitter();

  public hierarchyLevel: HierarchyLevel;

  public consts = WbsCreationComponentConsts;

  constructor(private systemWbsesFacade: SystemwbsesFacade, private translation: TranslocoService) { }

  validateHierarchyLevelKey(): boolean {
    if (
      this.hierarchyLevel.nameLogic.value != null &&
      this.hierarchyLevel.nameLogic.value.length > this.consts.maxLengths.wbsTypeName
    ) {
      this.hierarchyLevel.nameLogic.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.hierarchyLevel.nameLogic.errorArgs = { maxLength: this.consts.maxLengths.wbsTypeName };

      return false;
    }

    this.hierarchyLevel.nameLogic.errorCode = '';
    return true;
  }

  validateHierarchyLevelBlur(): boolean {
    this.hierarchyLevel.nameLogic.setValueDirect(this.hierarchyLevel.name || '');

    let groupedHierarchyLevel = this.hierarchyLevels
      .filter(hl => hl.name && !(hl.nameLogic.errorCode == 'FieldDataError_FieldMustBeFewerChars'))
      .reduce((r, a) => {
        r[a.name.toLocaleLowerCase()] = r[a.name.toLocaleLowerCase()] || [];
        r[a.name.toLocaleLowerCase()].push(a);
        return r;
      }, Object.create(null));

    Object.keys(groupedHierarchyLevel).forEach(key => {
      let hls = groupedHierarchyLevel[key];

      if (hls.length > 1) {
        let hl = hls.find(hl => hl.id === this.hierarchyLevel.id);

        if (hl && !hl.nameLogic.hasError) {
          if (hls.filter(hl => hl.nameLogic.hasError).length < hls.length - 1) {
            hl.nameLogic.errorCode = 'FieldDataError_WbsHierarchyLevelAlreadyExists';
          }
        } else {
          if (hls.filter(hl => hl.nameLogic.hasError).length == hls.length) {
            hls[0].nameLogic.errorCode = '';
            let i = 0;
            for (i = 1; i < hls.length; i++) {
              hls[i].nameLogic.errorCode = 'FieldDataError_WbsHierarchyLevelAlreadyExists';
            }
          }
        }
      } else {
        hls[0].nameLogic.errorCode = '';
      }
    });

    return true;
  }

  hierarchyLevelFocusOut(event: FocusEvent) {
    if (event != null) {
      if (!this.hierarchyLevel.nameLogic.hasValue) {
        this.hierarchyLevel.nameLogic.setValueDirect(this.translation.translate<string>('wbs.settingLevel.settingLevelValue', { value: this.hierarchyLevel.levelNo}));
        this.validateHierarchyLevelBlur();

        if (this.hierarchyLevel.nameLogic.hasError) {
          if (this.textInput && this.textInput.input) {
            let element = this.textInput.input.nativeElement;
            if (element) {
              element.focus();
            }
          }
        }
      }

      this.saveHierarchy.emit();
    }
  }
}
