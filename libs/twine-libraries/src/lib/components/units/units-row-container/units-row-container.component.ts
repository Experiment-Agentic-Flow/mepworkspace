import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { DropdownItem, BsBaseItem } from '../../../common/BaseDropdown';
import { MoreKeys } from '../../../common/MoreMenuComponent';

import { EditingUnitRow } from '../../../../../../../apps/twineui/src/app/viewModel/unit';
import { UnitsFacade } from '@hcworkspace/twine-persist';
import { TextInputComponent } from '../../../common/textinput/TextInputComponent';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { BsSimpleModalComponent } from '../../../common/modals/bs-simple-modal.component';
import { BaseModalData } from '../../../common/modals/bs-base-modal';
import { UnitSystemVM } from '../../../../../../../apps/twineui/src/app/viewModel/unitsystem';
import { UnitTypeVM } from '../../../../../../../apps/twineui/src/app/viewModel/unittype';
import { ConfirmModalData, BsConfirmModalComponent } from '../../../common/modals/bs-confirm-modal.component';
import { Key } from 'wijmo/wijmo';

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
  @ViewChild('aliasInformationModal', { static: true }) aliasInformationModal: BsSimpleModalComponent;
  @Input('units') set setUnits(value: EditingUnitRow) {
    if (value) {
      this.units = value;
      this.loadLocalUnitSystems();
    }
  }
  @Input() allUnits: EditingUnitRow[];
  @Input() moreMenuItems: DropdownItem[];
  @Input('unitTypes') set setUnitTypes(values: UnitTypeVM[]) {
    if (values) {
      this.unitTypes = values;
      this.loadLocalUnitSystems();
    }
  }
  @Input('unitSystems') set setUnitSystems(values: UnitSystemVM[]) {
    if (values) {
      this.unitSystems = values;

      this.localUnitSystems = this.unitSystems.map(us => {
        let item = new BsBaseItem(us.systemName);
        item.key = us.id;
        item.visible = true;
        item.disabled = false;
        return item;
      });

      let us = this.unitSystems.find(us => us.systemName.toLocaleLowerCase() === 'none');

      if (us) {
        this.noneUnitSystemId = us.id;
      }

      this.loadLocalUnitSystems();
    }
  }
  @Output() onNewRow = new EventEmitter<string>();

  @ViewChild('textUnit', { static: false })
  set setTextCode(value: TextInputComponent) {
    if (this.units) {
      this.units.unitInput = value;
    }
  }

  @ViewChild('unitDeleteConfirmModal', { static: true }) unitDeleteConfirmModal: BsConfirmModalComponent;

  units: EditingUnitRow;
  unitTypes: UnitTypeVM[];
  unitSystems: UnitSystemVM[];
  moreItems: DropdownItem[] = [];
  consts = UnitComponentConsts;
  isExpand: boolean = true;
  noneUnitSystemId: string;
  localUnitSystems: BsBaseItem[] = [];

  constructor(private unitsFacade: UnitsFacade) { }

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

  onKeyupExpandOrCollapse(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.toggleExpandUnit();
    }
  }

  get moreMenuItemsToDisplay(): DropdownItem[] {
    const available: DropdownItem[] = [];
    const deleteEntry = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Delete);
    available.push(deleteEntry);
    return available;
  }

  saveChanges() {
    if (!this.isDisabled && !this.units.unitHasError) {
      if (this.units.isNewUnit) {
        this.unitsFacade.createUnit(this.units.toUnitVM().toDto());
      } else {
        this.applyChanges(this.units);
      }
    }
  }

  applyChanges(unit: EditingUnitRow) {
    let patch = new JsonPatch();

    if (unit.unitLogic.dirty) {
      patch.replace('unit', unit.unitText);
    }

    if (unit.nameLogic.dirty) {
      patch.replace('name', unit.name);
    }

    if (unit.aliasesLogic.dirty) {
      patch.replace('abbreviations', EditingUnitRow.splitAlias(unit.aliases));
    }

    if (unit.unitTypeId !== unit.unit.unitTypeId) {
      patch.replace('unitTypeId', unit.unitTypeId);
    }

    if (unit.unitSystemId !== unit.unit.unitSystemId) {
      patch.replace('unitSystemId', unit.unitSystemId);
    }

    if (unit.defaultConversionUnitID !== unit.unit.defaultConversionUnitID) {
      patch.replace('defaultConversionUnitID', unit.defaultConversionUnitID);
    }

    if (unit.sourceValueLogic.hasChanges) {
      patch.replace('sourcevalue', unit.sourceValue);
    }

    if (unit.targetValueLogic.hasChanges) {
      patch.replace('targetvalue', unit.targetValue);
    }

    if (unit.targetUnitID !== unit.unit.targetUnitID) {
      patch.replace('targetUnitID', unit.targetUnitID);
    }

    if (patch.items.length > 0) {
      if (unit.aliasesLogic.dirty) {
        patch.replace('abbreviations', []);
        this.unitsFacade.editUnit(unit.toUnitVM().toDto(), patch);
        patch = new JsonPatch();
        patch.replace('abbreviations', EditingUnitRow.splitAlias(unit.aliases));
      }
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
      return false;
    }

    this.units.unitLogic.setValueDirect(this.units.unitText);
    this.units.sourceUnitLogic.setValueDirect(this.units.unitText);

    if (this.units.unitLogic.dirty) {
      this.units.sourceUnitLogic.setValueDirect(this.units.unitLogic.value);
    }

    if (!this.units.unitLogic.hasValue) {
      this.units.unitLogic.setValueDirect(this.units.unitLogic.value != null ? this.units.unitLogic.value.trim() : '');
      this.units.unitLogic.errorCode = 'FieldDataError_FieldIsRequired';
      return false;
    }

    if (this.units.unitLogic.value.length > 0 && this.units.unitLogic.value.length < this.consts.minLengths.unit) {
      this.units.unitLogic.errorCode = 'FieldDataError_FieldMustBeMoreChars';
      this.units.unitLogic.errorArgs = { minLength: this.consts.minLengths.unit };
      return false;
    }

    if (this.allUnits.any(i => i.unit.id !== this.units.unit.id && i.unitText === this.units.unitText)) {
      this.units.unitLogic.errorCode = 'FieldDataError_UnitAlreadyExists';
      return false;
    }

    return true;
  }

  validateAliasesKey(): boolean {
    const aliasesLogicList = this.units.aliasesLogic.value.split(',');
    for (let index = 0; index < aliasesLogicList.length; index++) {
      const alias = aliasesLogicList[index];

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
    if (this.isDisabled) {
      return false;
    }

    if (this.units.aliasesLogic.hasValue && this.units.aliasesLogic.hasChanges) {
      let aliasesList = [...new Set(this.units.aliases.split(',').filter(e => e.trim()))];
      let maxLengthAliases: MockAliasesTruncation[] = [];
      let duplicateAliases: string[] = [];

      if (!this.units.aliasesLogic.hasError) {
        aliasesList = aliasesList.map(alias => {
          if (alias.length > this.consts.maxLengths.aliases) {
            maxLengthAliases.push(new MockAliasesTruncation(alias, alias = alias.substring(0, this.consts.maxLengths.aliases)));
          }

          if (this.allUnits.any(unit => unit.unit.id !== this.units.unit.id && unit.aliasesLogic.hasValue && unit.aliases.split(',').indexOf(alias) > -1)) {
            duplicateAliases.push(alias);
          }

          return alias;
        });

        duplicateAliases.forEach(alias => aliasesList.remove(alias));
      }

      let aliases = aliasesList.join(',');
      if (this.units.aliasesLogic.value !== aliases) {
        this.units.aliasesLogic.setValueDirect(aliases);
      }

      if ((maxLengthAliases != null && maxLengthAliases.length > 0) ||
        (duplicateAliases != null && duplicateAliases.length > 0)) {
        this.showAliasesPopupModal(maxLengthAliases, duplicateAliases);
      }
    }

    return true;
  }

  validateNameKey(): boolean {
    if (this.units.nameLogic.value.length > this.consts.maxLengths.name) {
      this.units.nameLogic.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.units.nameLogic.errorArgs = { maxLength: this.consts.maxLengths.name };
      return false;
    }

    this.units.nameLogic.errorCode = '';
    return true;
  }

  validateNameBlur(): boolean {
    if (this.isDisabled) {
      return false;
    }

    if (this.units.nameLogic.value !== this.units.name) {
      this.units.nameLogic.setValueDirect(this.units.name);
    }

    return true;
  }

  get isDisabled(): boolean {
    if (this.units.isNewUnit) {
      return false;
    }

    if (this.units.unitHasError) {
      return false;
    }

    return this.allUnits.any(units => units.unit.id !== this.units.unit.id && (units.isNewUnit || units.unitHasError));
  }

  get isSystemDisabled(): boolean{
    if(this.units.unitSystemId === this.noneUnitSystemId){
      return true;
    }
    return false;
  }

  onChangeType(unitTypeId: string) {
    this.units.unitTypeId = unitTypeId;
    this.loadLocalUnitSystems();
    let localUnitSystems = this.localUnitSystems.filter(lus => lus.visible);
    if (localUnitSystems && localUnitSystems.length > 0) {
      let lus = this.localUnitSystems.find(lus => lus.key === this.units.unitSystemId);
      this.onChangeSystem(((lus == null || !lus.visible) ? localUnitSystems[0].key : this.units.unitSystemId), false);
    }

    this.saveChanges();
  }

  onChangeSystem(unitSystemId: string, saveChanges: boolean = true) {
    this.units.unitSystemId = unitSystemId;
    this.units.defaultConversionUnitID = this.units.targetUnitID = undefined;

    if (saveChanges) {
      this.saveChanges();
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
  showAliasesPopupModal(maxLengthAliases: MockAliasesTruncation[], duplicateAliases: string[]) {
    const data = new BaseModalData();
    data.width = '400px';

    data.title = LocalizationManager.getElementText('UnitsComponent_Information_Title');
    data.paragraphs = [];

    if (maxLengthAliases != null && maxLengthAliases.length > 0) {
      let paragraph = LocalizationManager.getElementText('UnitsComponent_MaxLengthAliases_Paragraph');
      data.paragraphs = [...maxLengthAliases.map(alias => paragraph.replace("@@MaxLength@@", `${this.consts.maxLengths.aliases}`).replace("@@OriginalValue@@", alias.originalValue).replace("@@TruncatedValue@@", alias.truncatedValue))];
    }

    if (duplicateAliases != null && duplicateAliases.length > 0) {
      let paragraph = LocalizationManager.getElementText('UnitsComponent_DuplicateAliases_Paragraph');
      data.paragraphs.push(paragraph.replace('@@value@@', duplicateAliases.join(',')));
    }

    data.okText = LocalizationManager.getElementText('Generic_OK');

    this.aliasInformationModal.init(data);
    this.aliasInformationModal.show();
  }

  showDeleteConfirmModal() {
    if (this.unitDeleteConfirmModal) {
      const data = new ConfirmModalData();
      data.width = "400px";

      data.title = LocalizationManager.getElementText('UnitsComponent_DeleteConfirmModal_Title');
      data.paragraphs = [LocalizationManager.getElementText('UnitsComponent_DeleteConfirmModal_Paragraph')];

      data.inputLabel = LocalizationManager.getElementText('UnitsComponent_DeleteConfirmModal_ConfirmTextIndicator');
      data.confirmText = LocalizationManager.getElementText("UnitsComponent_DeleteConfirmModal_ConfirmText").toLocaleLowerCase();

      data.cancelText = LocalizationManager.getElementText('Generic_Cancel');
      data.okText = LocalizationManager.getElementText('UnitsComponent_DeleteConfirmModal_ConfirmText');

      this.unitDeleteConfirmModal.init(data);
      this.unitDeleteConfirmModal.show();
    }
  }

  onMoreMenuItem(key: string) {
    // if (key === MoreKeys.Delete) {
    //   if (this.units.isNewUnit) {
    //     this.allUnits.remove(this.units);
    //   }
    //   else {
    //     this.showDeleteConfirmModal();
    //   }
    // }
  }

  confirmOk() {
    this.unitsFacade.deleteUnit(this.units.unit.id);
  }

  confirmCancel() {

  }

  loadLocalUnitSystems() {
    if (this.units &&
      this.noneUnitSystemId && this.units.unitTypeId &&
      this.unitTypes && this.unitTypes.length > 0 &&
      this.localUnitSystems && this.localUnitSystems.length > 0) {
      let noneUnitTypes: string[] = ["count", "money", "time"];
      let unitType: UnitTypeVM = this.unitTypes.find(ut => ut.id === this.units.unitTypeId);

      if (unitType) {
        let isNoneUnitType = noneUnitTypes.indexOf(unitType.typeName.toLocaleLowerCase()) > -1;
        this.localUnitSystems.forEach(item => {
          item.visible = (isNoneUnitType ? item.key === this.noneUnitSystemId : item.key !== this.noneUnitSystemId);
        });
      }
    }
  }
}

export class MockAliasesTruncation {
  originalValue: string;
  truncatedValue: string;

  constructor(_originalValue: string, _truncatedValue: string) {
    this.originalValue = _originalValue;
    this.truncatedValue = _truncatedValue;
  }
}
