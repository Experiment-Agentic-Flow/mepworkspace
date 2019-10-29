import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { DropdownItem } from '../../../common/BaseDropdown';
import { MoreKeys } from '../../../common/MoreMenuComponent';

import { EditingUnitRow, UnitVM } from '../../../../../../../apps/twineui/src/app/viewModel/unit';
import { UnitsFacade, unitsReducer } from '@hcworkspace/twine-persist';
import { TextInputComponent } from '../../../common/textinput/TextInputComponent';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { BsSimpleModalComponent } from '../../../common/modals/bs-simple-modal.component';
import { BaseModalData } from '../../../common/modals/bs-base-modal';
import { UnitSystemVM } from '../../../../../../../apps/twineui/src/app/viewModel/unitsystem';
import { UnitTypeVM } from '../../../../../../../apps/twineui/src/app/viewModel/unittype';

export const UnitComponentConsts = {
  maxLengths: {
    unit: 15,
    name: 35,
    aliases: 15
  },
  minLengths: {
    unit: 1
  },
  key: 'unit'
};

@Component({
  selector: 'hcworkspace-units-row-container',
  templateUrl: './units-row-container.component.html',
  styleUrls: ['./units-row-container.component.scss']
})
export class UnitsRowContainerComponent implements OnInit {
  @ViewChild('truncateMaximumAliasChar', { static: true }) truncateMaximumAliasChar: BsSimpleModalComponent;
  @Input() units: EditingUnitRow;
  @Input() allUnits: EditingUnitRow[];
  @Input() moreMenuItems: DropdownItem[];
  @Input() unitTypes: UnitTypeVM[];
  @Input() unitSystems: UnitSystemVM[];
  @Output() onNewRow = new EventEmitter<string>();

  @ViewChild('textUnit', { static: false })
  set setTextCode(value: TextInputComponent) {
    if (this.units) {
      this.units.unitInput = value;
    }
  }
  public unitsRowExpanded: Boolean = false;
  moreItems: DropdownItem[] = [];
  consts = UnitComponentConsts;
  isExpand: boolean = true;

  constructor(private unitsFacade: UnitsFacade) {}

  ngOnInit() {
    var moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreItems.push(moreMenuItems);

    this.units.unitLogic.validateKey = () => this.validateUnitKey();
    this.units.unitLogic.validateBlur = () => this.validateUnitBlur();

    this.units.nameLogic.validateKey = () => this.validateNameKey();
    this.units.nameLogic.validateBlur = () => this.validateNameBlur();
    //this.units.aliasesLogic.validatorKey = () => true;
    this.units.aliasesLogic.validateKey = () => this.validateAliasesKey();
    this.units.aliasesLogic.validateBlur = () => this.validateAliasesBlur();
    if (this.units.isNewUnit) this.unitsRowExpanded = true;
  }

  toggleExpandUnit() {
    this.units.isExpanded = !this.units.isExpanded;
  }

  get toolTipUnitName() {
    return this.units.unitLogic.hasValue ? this.units.unitLogic.value : '';
  }

  get toolTipAliasName() {
    return this.units.aliasesLogic.hasValue ? this.units.aliasesLogic.value : '';
  }

  get toolTipName() {
    return this.units.nameLogic.hasValue ? this.units.nameLogic.value : '';
  }

  get moreMenuItemsToDisplay(): DropdownItem[] {
    const available: DropdownItem[] = [];
    const deleteEntry = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Delete);
    available.push(deleteEntry);
    return available;
  }

  applyNameChanges() {
    this.saveOrUpdate();
  }

  saveOrUpdate() {
    if (this.units.isNewUnit) {
      const unitDto = this.units.toUnitVM().toDto();
      unitDto.unit = this.units.unitText;
      unitDto.unitTypeId = this.units.unit.unitTypeId;
      unitDto.unitSystemId = this.units.unit.unitSystemId;

      if (unitDto.unit) {
        this.unitsFacade.createUnit(unitDto);
      }
    } else {
      this.applyChanges(this.units);
    }
  }

  applyChanges(unit: EditingUnitRow) {
    const patch = new JsonPatch();

    if (unit.unitLogic.dirty) {
      patch.replace('unit', unit.unitText);
    }

    if (unit.nameLogic.dirty) {
      patch.replace('name', unit.name);
    }

    if (unit.aliasesLogic.dirty) {
      patch.replace('aliases', unit.aliasesLogic.value);
    }

    if (unit.sourceValueLogic.hasChanges) {
      patch.replace('sourcevalue', unit.sourceValue);
    }

    if (unit.targetValueLogic.hasChanges) {
      patch.replace('targetvalue', unit.targetValue);
    }

    if (patch.items.length > 0) {
      this.unitsFacade.editUnit(unit.toUnitVM().toDto(), patch);
    }
  }

  get getColor() {
    if (this.units.isNewUnit) {
      return 'rgb(207, 225, 238)';
    } else {
      return '';
    }
  }

  get borderBottom() {
    if (this.units.isNewUnit) {
      return 'none';
    } else {
      return null;
    }
  }

  validateUnitKey(): boolean {
    this.units.dirty = true;
    if (this.units.unitLogic.value.length > this.consts.maxLengths.unit) {
      this.units.unitLogic.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.units.unitLogic.errorArgs = { maxLength: this.consts.maxLengths.unit };
      return false;
    }

    if (this.units.unitLogic.value.startsWithNonNumber()) {
      this.units.unitLogic.errorCode = 'FieldDataError_MustBeginWithNonNumber';
      return false;
    }

    const res = this.units.unitLogic.value.isAlphaNumericWithSpace1();
    if (res) {
      this.units.unitLogic.errorCode = 'FieldDataError_FieldMustBeSpecial';
      return false;
    }

    this.units.unitLogic.errorCode = '';
    return true;
  }

  validateUnitBlur(): boolean {
    if (this.isDisabled) {
      this.units.unitLogic.focused = false;
      return false;
    }

    if (!this.units.unitLogic.hasValue) {
      this.units.unitLogic.setValueDirect(this.units.unitLogic.value != null ? this.units.unitLogic.value.trim() : '');
      this.units.unitLogic.errorCode = 'FieldDataError_FieldIsRequired';
      return false;
    }
    this.units.unitLogic.setValueDirect(this.units.unitLogic.value.trim());

    if (this.units.unitLogic.value.length > 0 && this.units.unitLogic.value.length < this.consts.minLengths.unit) {
      this.units.unitLogic.errorCode = 'FieldDataError_FieldMustBeMoreChars';
      this.units.unitLogic.errorArgs = { minLength: this.consts.minLengths.unit };
      return false;
    }

    if (this.units.unitLogic.dirty && this.units.unitLogic.value != undefined) {
      let idInUse = this.allUnits.any(i => i.unit.id !== this.units.unit.id && i.unitText === this.units.unitText);
      if (idInUse) {
        this.units.unitLogic.errorCode = 'FieldDataError_UnitAlreadyExists';
      }
      if (this.units.unitLogic.hasError) return false;
    }
    return true;
  }

  validateAliasesKey(): boolean {
    const aliasesLogicList = this.units.aliasesLogic.value.split(',');
    for (let index = 0; index < aliasesLogicList.length; index++) {
      const alias = aliasesLogicList[index];
      // if (alias.length > this.consts.maxLengths.aliases) {
      //   this.units.aliasesLogic.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      //   this.units.aliasesLogic.errorArgs = { maxLength: this.consts.maxLengths.aliases };
      //   return false;
      // }

      if (alias.startsWithNonNumber()) {
        this.units.aliasesLogic.errorCode = 'FieldDataError_MustBeginWithNonNumber';
        return false;
      }

      const res = alias.isAlphaNumericWithSpace1();
      if (res) {
        this.units.aliasesLogic.errorCode = 'FieldDataError_FieldMustBeSpecial';
        return false;
      }
    }
    this.units.aliasesLogic.errorCode = '';
    return true;
  }

  validateAliasesBlur(): boolean {
    let truncatedValues: MockAliasesTruncation[] = [];
    const aliasesLogicList = this.units.aliasesLogic.value.split(',').filter(e => e.trim());
    this.units.aliasesLogic.setValueDirect(
      [...new Set(aliasesLogicList)]
        .map(e => {
          let result = e.trim();
          if (e.length > this.consts.maxLengths.aliases) {
            truncatedValues.push(new MockAliasesTruncation(result, (result = result.substring(0, 15))));
          }
          return result;
        })
        .join(',')
    );

    if (truncatedValues.length > 0) {
      this.showTruncatePopupModal(truncatedValues);
    }
    return true;
  }

  validateNameKey(): boolean {
    this.units.dirty = true;
    if (this.units.nameLogic.value.length > this.consts.maxLengths.name) {
      this.units.nameLogic.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.units.nameLogic.errorArgs = { maxLength: this.consts.maxLengths.name };
      return false;
    }
    this.units.nameLogic.errorCode = '';
    return true;
  }

  validateNameBlur(): boolean {
    return true;
  }

  get isDisabled(): boolean {
    if (this.units.isNewUnit) {
      return false;
    }
    if (this.units.unitHasError) {
      return false;
    }
    return this.allUnits.any(units => units.unit.id !== this.units.unit.id && this.units.unitHasError);
  }

  onChangeType(type: UnitTypeVM, unit: EditingUnitRow) {
    const patch = new JsonPatch();
    if (type) {
      patch.replace('unitTypeId', type);
    }
    if (patch.items.length > 0) {
      this.unitsFacade.editUnit(unit.toUnitVM().toDto(), patch);
    }
  }

  onChangeSystem(system: UnitSystemVM, unit: EditingUnitRow) {
    const patch = new JsonPatch();
    if (system) {
      patch.replace('unitSystemId', system);
    }
    if (patch.items.length > 0) {
      this.unitsFacade.editUnit(unit.toUnitVM().toDto(), patch);
    }
  }

  // get getTypeIcon(): string[] {
  //   let fontIcon: string[] = [];
  //   this.types.forEach(tf => {
  //     fontIcon.push(tf.fontIcon);
  //   });
  //   return fontIcon;
  // }

  //To Display Popup
  showTruncatePopupModal(truncatedValues: MockAliasesTruncation[]) {
    if (this.truncateMaximumAliasChar) {
      const data = new BaseModalData();
      data.width = '400px';

      data.title = LocalizationManager.getElementText('UnitsComponent_TruncateMessage_Title');
      data.paragraphs = [
        ...truncatedValues.map(value => {
          let paragraph = LocalizationManager.getElementText('UnitsComponent_TruncateMessage_Paragraph');
          return paragraph
            .replace('@@OriginalValue@@', value.originalValue)
            .replace('@@TruncatedValue@@', value.truncatedValue);
        })
      ];

      // data.inputLabel = LocalizationManager.getElementText('ViewCostLibrariesComponent_CostLibraryDeleteConfirmModal_ConfirmTextIndicator');
      // data.confirmText = LocalizationManager.getElementText("ViewCostLibrariesComponent_CostLibraryDeleteConfirmModal_ConfirmText").toLocaleLowerCase();

      // data.cancelText = LocalizationManager.getElementText('Generic_Cancel');
      data.okText = LocalizationManager.getElementText('Generic_OK');

      this.truncateMaximumAliasChar.init(data);
      this.truncateMaximumAliasChar.show();
    }
  }

  confirmOk() {}
}

export class MockAliasesTruncation {
  originalValue: string;
  truncatedValue: string;

  constructor(_originalValue: string, _truncatedValue: string) {
    this.originalValue = _originalValue;
    this.truncatedValue = _truncatedValue;
  }
}
