import { Component, OnInit, Input, EventEmitter, Output, ViewChild, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { DateTimeFormats } from 'libs/twine-libraries/src/lib/common/localization/DateTimeFormats';
import {
  TextInputLogic,
  TextInputValidator,
  TextInputLogicMode
} from 'libs/twine-libraries/src/lib/common/textinput/TextInputLogic';
import { WbsTypeVM } from 'apps/twineui/src/app/viewModel/wbstype';
import { SystemwbsesFacade, WbsItemsFacade } from '@hcworkspace/twine-persist';
import { FocusHelper } from 'libs/twine-libraries/src/lib/utils/focus-helper/focus-helper';
import { Key } from 'wijmo/wijmo';
import { WbsTypeDto } from 'apps/twineui/src/app/dto/wbstype';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { TextInputComponent } from 'libs/twine-libraries/src/lib/common/textinput/TextInputComponent';
import { PlusMinusTextInputComponent } from 'libs/twine-libraries/src/lib/common/PlusMinusTextInputComponent';
import { WbsVM } from 'apps/twineui/src/app/viewModel/wbs';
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
  selector: 'hcworkspace-wbssettings',
  templateUrl: './wbs-settings.component.html',
  styleUrls: ['./wbs-settings.component.scss']
})
export class WbsSettingsComponent implements OnInit {
  @ViewChild(PlusMinusTextInputComponent, { static: false }) child: PlusMinusTextInputComponent;
  @Input() wbsType: WbsTypeVM;
  @Input() wbsHierarchies: WbsTypeVM[];
  @Output() wbsUpdated = new EventEmitter<{ wbs: WbsTypeDto; fieldName: string; extra?: any }>();
  public name = new TextInputLogic();
  public durationLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.Integer);
  public levels: HierarchyLevel[] = [];
  private idNameWbs: { [id: string]: string } = {};

  focusHelper = new FocusHelper();
  onlineFocused: boolean = false;
  lastModified: Date;
  lastModifiedBy: string;

  consts = WbsCreationComponentConsts;

  constructor(
    public readonly dateTimeFormats: DateTimeFormats,
    public systemWbsesFacade: SystemwbsesFacade
  ) {
  }

  ngOnInit() {
    this.systemWbsesFacade.allSystemWbses$.subscribe(
      (data: any[]) => {
        for (let i = 0; i < data.length; i++) {
          this.idNameWbs[data[i].id] = data[i].name;
        }
      },
      error => console.log('Error grtting Wbs Types', error)
    );

    this.name.validateKey = () => this.validateNameKey();
    this.name.validateBlur = () => this.validateNameBlur();
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  ngOnChanges(changes: SimpleChanges) {
    console.log(changes);
    if (changes.wbsType && changes.wbsType.currentValue && changes.wbsType.currentValue.name) {
      this.name.setInitialValue(changes.wbsType.currentValue.name);
    }

    if (changes.wbsHierarchies && changes.wbsHierarchies.currentValue && changes.wbsHierarchies.currentValue.length > 0) {
      this.durationLogic.setInitialValue(changes.wbsHierarchies.currentValue.length);
      this.levels = (changes.wbsHierarchies.currentValue as WbsTypeVM[]).map((wt, index) => {
        let hierarchyLevel = new HierarchyLevel();
        hierarchyLevel.id = wt.id;
        hierarchyLevel.nameLogic.setInitialValue(wt.name);
        hierarchyLevel.levelNo = index + 1;
        return hierarchyLevel;
      });
    }

    let levels: WbsTypeVM[] = [changes.wbsType.currentValue, ...changes.wbsHierarchies.currentValue];
    let level = levels.max((level1, level2) => {
      if (level1.lastModified > level2.lastModified) {
        return 1;
      } else if (level1.lastModified < level2.lastModified) {
        return -1;
      }
      return 0;
    });

    this.lastModified = level.lastModified;
    this.lastModifiedBy = level.lastModifiedBy;
  }

  get toolTipWbsName() {
    return this.name.hasValue ? this.name.value : '';
  }

  beginEdit() {
    if (this.getErrorLevel == null) {
      this.name.focused = true;
      this.focusHelper.requestFocusOnId('name-');
    }
  }

  onTabKeyEsc(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.beginEdit();
    }
  }

  validateNameKey(): boolean {
    if (this.name.value.length > this.consts.maxLengths.WbsName) {
      this.name.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.name.errorArgs = { maxLength: this.consts.maxLengths.WbsName };
      return false;
    }

    this.name.errorCode = '';
    return true;
  }

  validateNameBlur(): boolean {
    if (!this.name.hasValue) {
      this.name.errorCode = 'FieldDataError_FieldIsRequired';
      return false;
    }

    if (this.name.value.length > 0 && this.name.value.length < this.consts.minLengths.WbsName) {
      this.name.errorCode = 'FieldDataError_FieldMustBeMoreChars';
      this.name.errorArgs = { minLength: this.consts.minLengths.WbsName };
      return false;
    }

    if (this.name.dirty && this.name.value != undefined) {
      const trim = this.name.value.trim();
      if (this.name.value != trim) this.name.value = trim;

      if (this.name.value.length > this.consts.maxLengths.WbsName) {
        this.name.errorCode = 'FieldDataError_FieldMustBeFewerChars';
        this.name.errorArgs = { maxLength: this.consts.maxLengths.WbsName };
        return false;
      }

      if (this.name.value.length < this.consts.minLengths.WbsName) {
        this.name.errorCode = 'FieldDataError_FieldMustBeMoreChars';
        this.name.errorArgs = { minLength: this.consts.minLengths.WbsName };
        return false;
      }
    }

    let nameInUse1 = false;
    if (this.idNameWbs && this.name.dirty) {
      for (let id in this.idNameWbs) {
        if (
          id !== this.wbsType.id &&
          this.idNameWbs[id].trim().toLowerCase() === this.name.value.trim().toLowerCase()
        ) {
          nameInUse1 = true;
          break;
        }
      }
      this.name.errorCode = nameInUse1 ? 'FieldDataError_WbsAlreadyExists' : '';
    }

    if (!nameInUse1) {
      //Set it Back
      this.name.value = this.name.value.trim();
    }

    return !nameInUse1;
  }

  changeName() {
    if (this.name.hasChanges) {
      const patch = new JsonPatch();
      patch.replace('/name', this.name.value.trim());

      const self = this;
      this.systemWbsesFacade.updateWbsType(this.wbsType.id, patch);
      this.wbsType.name = this.name.value;
      this.wbsUpdated.emit({ wbs: null, fieldName: 'name' });
    }
  }

  toggleOnline() {
    const patch = new JsonPatch();
    patch.replace('/isOnline', !this.wbsType.isOnline);
    this.systemWbsesFacade.updateWbsType(this.wbsType.id, patch);
  }

  onKeyUpOnline(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.toggleOnline();
    }
  }

  get getErrorLevel(): HierarchyLevel {
    return this.levels.find(level => level.nameLogic.hasError)
  }

  isLevelDisabled(levelNo: number): boolean {
    let level = this.getErrorLevel;

    if (level != null) {
      return level.levelNo != levelNo;
    }

    return false;
  }
}

export class HierarchyLevel {
  nameLogic: TextInputLogic = new TextInputLogic();
  id: string;
  levelNo: number;
  get label(): string {
    return "Hierarchy Level " + this.levelNo;
  }

  get name() {
    return this.nameLogic.hasValue ? this.nameLogic.value.trim() : undefined;
  }
}
