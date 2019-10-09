import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { DateTimeFormats } from 'libs/twine-libraries/src/lib/common/localization/DateTimeFormats';
import { TextInputLogic, TextInputLogicMode } from 'libs/twine-libraries/src/lib/common/textinput/TextInputLogic';
import { WbsTypeVM } from 'apps/twineui/src/app/viewModel/wbstype';
import { SystemwbsesFacade, WbsItemsFacade } from '@hcworkspace/twine-persist';
import { Key } from 'wijmo/wijmo';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { PlusMinusTextInputComponent } from 'libs/twine-libraries/src/lib/common/PlusMinusTextInputComponent';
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
  selector: 'hcworkspace-wbssettings',
  templateUrl: './wbs-settings.component.html',
  styleUrls: ['./wbs-settings.component.scss']
})
export class WbsSettingsComponent implements OnInit {
  @ViewChild(PlusMinusTextInputComponent, { static: false }) child: PlusMinusTextInputComponent;
  @ViewChild('wbsTypeNameInput', { static: false }) wbsTypeNameInput: TextInputComponent;
  wbsType: WbsTypeVM;
  wbsHierarchies: WbsTypeVM[] = [];
  @Input('wbsSettingsData') set setWbsSettingsData(value: WbsSettingsVM) {
    if (value != null) {
      this.wbsType = value.wbsTypeData;
      this.wbsHierarchies = value.wbsHierarchies;
      this.lastModified = value.lastModified;
      this.lastModifiedBy = value.lastModifiedBy;

      if (this.wbsType && this.wbsType.name) {
        this.name.setInitialValue(this.wbsType.name);
      }

      if (this.wbsHierarchies && this.wbsHierarchies.length > 0) {
        this.durationLogic.setInitialValue(this.wbsHierarchies.length);
        this.levels = (this.wbsHierarchies as WbsTypeVM[]).map((wt, index) => {
          let hierarchyLevel = new HierarchyLevel();
          hierarchyLevel.id = wt.id;
          hierarchyLevel.nameLogic.setInitialValue(wt.name);
          hierarchyLevel.levelNo = index + 1;
          return hierarchyLevel;
        });
      }
    }
  }
  public name = new TextInputLogic();
  public durationLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.Integer);
  public levels: HierarchyLevel[] = [];
  private idNameWbs: { [id: string]: string } = {};

  wbsTypeNameDisabled: boolean = true;
  onlineFocused: boolean = false;
  lastModified: Date;
  lastModifiedBy: string;

  consts = WbsCreationComponentConsts;

  constructor(
    public readonly dateTimeFormats: DateTimeFormats,
    public systemWbsesFacade: SystemwbsesFacade,
    public wbsItemsFacade: WbsItemsFacade
  ) { }

  ngOnInit() {
    this.systemWbsesFacade.allSystemWbses$.subscribe(
      (data: any[]) => {
        for (let i = 0; i < data.length; i++) {
          this.idNameWbs[data[i].id] = data[i].name;
        }
      },
      error => console.log('Error grtting Wbs Types', error)
    );

    this.systemWbsesFacade.getUpdated$.subscribe(updatedWbsType => {
      if (this.wbsType && updatedWbsType) {
        this.lastModified = updatedWbsType.lastModified;
        this.lastModifiedBy = updatedWbsType.lastModifiedBy;

        if (this.wbsType.id === updatedWbsType.id) {
          this.wbsType.name = updatedWbsType.name;
          this.wbsType.isOnline = updatedWbsType.isOnline;
          this.name.setInitialValue(this.wbsType.name);
        } else {
          let index = this.wbsHierarchies.findIndex(wh => wh.id === updatedWbsType.id);
          if (index > -1) {
            this.wbsHierarchies[index].name = updatedWbsType.name;
            this.levels[index].nameLogic.setInitialValue(updatedWbsType.name);
            this.levels[index].nameLogic.dirty = false;
          }
        }
      }
    });

    this.wbsItemsFacade.getUpdated$.subscribe(updatedWbs => {
      if (updatedWbs) {
        this.lastModified = updatedWbs.lastModified;
        this.lastModifiedBy = updatedWbs.lastModifiedBy;
        this.wbsItemsFacade.clearUpdatedWbsItem();
      }
    });

    this.name.validateKey = () => this.validateNameKey();
    this.name.validateBlur = () => this.validateNameBlur();
  }

  get toolTipWbsName() {
    return this.name.hasValue ? this.name.value : '';
  }

  beginEdit() {
    this.wbsTypeNameDisabled = false;

    setTimeout(() => {
      if (this.wbsTypeNameInput != null) {
        this.wbsTypeNameInput.input.nativeElement.focus();
      }
    });
  }

  onTabKeyEvent(event: KeyboardEvent) {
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
      this.name.setValueDirect(this.name.value != null ? this.name.value.trim() : '');
      this.name.errorCode = 'FieldDataError_FieldIsRequired';
      return false;
    }

    this.name.setValueDirect(this.name.value.trim());

    if (this.name.value.length > 0 && this.name.value.length < this.consts.minLengths.WbsName) {
      this.name.errorCode = 'FieldDataError_FieldMustBeMoreChars';
      this.name.errorArgs = { minLength: this.consts.minLengths.WbsName };
      return false;
    }

    if (this.name.value.length > this.consts.maxLengths.WbsName) {
      this.name.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.name.errorArgs = { maxLength: this.consts.maxLengths.WbsName };
      return false;
    }

    let nameInUse1 = false;
    if (this.idNameWbs) {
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
    this.wbsTypeNameDisabled = true;
    return !nameInUse1;
  }

  changeName() {
    this.saveSettings();
    this.wbsTypeNameDisabled = true;
  }

  toggleOnline(event) {
    this.wbsType.isOnline = event.checked;
    this.saveSettings();
  }

  onKeyUpOnline(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter) {
      this.wbsType.isOnline = !this.wbsType.isOnline;
      this.saveSettings();
    }
  }

  onSaveHierarchy() {
    this.saveSettings();
  }

  get getHierarchyError() {
    return this.levels.any(level => level.nameLogic.hasError);
  }

  saveSettings() {
    if (this.name.hasError || this.getHierarchyError) return;

    const patch = new JsonPatch();
    patch.replace('/name', this.name.value.trim());
    patch.replace('/isOnline', this.wbsType.isOnline);
    this.systemWbsesFacade.updateWbsType(this.wbsType.id, patch);

    for (let level of this.levels.filter(level => level.nameLogic.dirty)) {
      const patchLevel = new JsonPatch();
      patchLevel.replace('/name', level.name);
      this.systemWbsesFacade.updateWbsType(level.id, patchLevel);
    }
  }
}

export class HierarchyLevel {
  nameLogic: TextInputLogic = new TextInputLogic();
  id: string;
  levelNo: number;
  get label(): string {
    return 'Hierarchy Level ' + this.levelNo;
  }

  get name() {
    return this.nameLogic.hasValue ? this.nameLogic.value.trim() : undefined;
  }
}

export class WbsSettingsVM {
  wbsTypeData: WbsTypeVM;
  wbsHierarchies: WbsTypeVM[];
  lastModified: Date;
  lastModifiedBy: string;
}
