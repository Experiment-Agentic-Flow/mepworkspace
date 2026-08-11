import { Component, Input, ViewChild, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoService, TranslocoDirective } from '@jsverse/transloco';
import { HierarchyLevel } from '../../../hierarchy-level';
import { WbsCreationComponentConsts } from '../../../wbs-creation-component-consts';
import { TextInputComponent } from '@hcworkspace/ecui/ui-common';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';

@Component({
  selector: 'twineworkspace-wbssettingslevel',
  templateUrl: './wbs-settings-level.component.html',
  styleUrls: ['./wbs-settings-level.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslocoDirective, TextInputComponent],
})
export class WbsSettingsLevelComponent {
  @Input('hierarchyLevel') set setHierarchyLevel(value: HierarchyLevel) {
    if (value) {
      this.hierarchyLevel = value;
      this.hierarchyLevel.nameLogic.validateKey = () => this.validateHierarchyLevelKey();
      this.hierarchyLevel.nameLogic.validateBlur = () => this.validateHierarchyLevelBlur();
    }
  }
  @Input() hierarchyLevels: HierarchyLevel[];
  @Input() id = 'wbsTypeLevel';

  @ViewChild('textInput') textInput: TextInputComponent;
  @Output() saveHierarchy = new EventEmitter();
  @Output() hasError = new EventEmitter();

  public hierarchyLevel: HierarchyLevel;

  public consts = WbsCreationComponentConsts;

  constructor(private translation: TranslocoService) {}

  validateHierarchyLevelKey(): boolean {
    if (
      this.hierarchyLevel.nameLogic.value != undefined &&
      this.hierarchyLevel.nameLogic.value.length > this.consts.maxLengths.wbsTypeName
    ) {
      this.hierarchyLevel.nameLogic.errorCode = 'fieldMustBeFewerChars';
      this.hierarchyLevel.nameLogic.errorArgs = { maxLength: this.consts.maxLengths.wbsTypeName };
      this.hasError.emit(true);
      return false;
    }

    this.hierarchyLevel.nameLogic.errorCode = '';
    this.hasError.emit(false);
    return true;
  }

  validateHierarchyLevelBlur(): boolean {
    this.hierarchyLevel.nameLogic.setValueDirect(this.hierarchyLevel.name || '');

    const groupedHierarchyLevel = this.hierarchyLevels
      .filter((hl) => hl.name && !(hl.nameLogic.errorCode === 'fieldMustBeFewerChars'))
      .reduce((r, a) => {
        const lower = FieldUtils.toLocaleLowerCase(a.name);
        r[lower] = r[lower] || [];
        r[lower].push(a);
        return r;
      }, Object.create(null));

    Object.keys(groupedHierarchyLevel).forEach((key) => {
      const hls = groupedHierarchyLevel[key];

      if (hls.length > 1) {
        const hl = hls.find((hl) => hl.id === this.hierarchyLevel.id);

        if (hl && !hl.nameLogic.hasError) {
          if (hls.filter((hl) => hl.nameLogic.hasError).length < hls.length - 1) {
            hl.nameLogic.errorCode = 'wbsHierarchyLevelAlreadyExists';
            this.hasError.emit(true);
          }
        } else {
          if (hls.filter((hl) => hl.nameLogic.hasError).length === hls.length) {
            hls[0].nameLogic.errorCode = '';
            let i = 0;
            for (i = 1; i < hls.length; i++) {
              hls[i].nameLogic.errorCode = 'wbsHierarchyLevelAlreadyExists';
              this.hasError.emit(true);
            }
          }
        }
      } else {
        hls[0].nameLogic.errorCode = '';
        this.hasError.emit(false);
      }
    });

    return true;
  }

  hierarchyLevelNameChanged() {
    if (!this.hierarchyLevel.nameLogic.hasValue) {
      this.hierarchyLevel.nameLogic.setValueDirect(
        this.translation.translate<string>('wbs.settingLevel.settingLevelValue', {
          value: this.hierarchyLevel.levelNumber,
        })
      );
      this.validateHierarchyLevelBlur();

      if (this.hierarchyLevel.nameLogic.hasError) {
        if (this.textInput && this.textInput.input) {
          const element = this.textInput.input.nativeElement;
          if (element) {
            element.focus();
          }
        }
      }
    }

    this.saveHierarchy.emit();
  }

  onFocus(event: TextInputComponent) {
    this.hasError.emit(event.textInput.hasError ? true : false);
  }
}
