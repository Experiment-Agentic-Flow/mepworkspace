import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { DropdownItem, BsBaseItem } from '../../../common/BaseDropdown';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { EditingUnitRow } from '../../../../../../../apps/twineui/src/app/viewModel/unit';
import { UnitsFacade } from '@hcworkspace/twine-persist';
import { TextInputComponent } from '../../../common/textinput/TextInputComponent';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { BsSimpleModalComponent } from '../../../common/modals/bs-simple-modal.component';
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

      this.localUnitTypes = this.unitTypes.map(ut => {
        let item = new BsBaseItem(ut.typeName);
        item.key = ut.id;
        item.text = ut.typeName;
        item.icon = ut.iconName;
        return item;
      });
      this.loadLocalUnitSystems();
    }
  }
  @Input('unitSystems') set setUnitSystems(values: UnitSystemVM[]) {
    if (values) {
      this.unitSystems = values;

      this.localUnitSystems = this.unitSystems
        .map(us => {
          let item = new BsBaseItem(us.systemName);
          item.key = us.id;
          item.visible = true;
          item.disabled = false;
          return item;
        })
        .sort((us1, us2) => us2.text.toLocaleLowerCase().localeCompare(us1.text.toLocaleLowerCase()));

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
  localUnitTypes: BsBaseItem[] = [];

  constructor(private unitsFacade: UnitsFacade) {}

  ngOnInit() {
    var moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreItems.push(moreMenuItems);

    this.units.unitLogic.validateKey = () => this.validateUnitKey();
    this.units.unitLogic.validateBlur = () => this.validateUnitBlur();

    this.units.nameLogic.validateKey = () => this.validateNameKey();
    this.units.nameLogic.validateBlur = () => this.validateNameBlur();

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

    if (unit.unitLogic.hasChanges) {
      patch.replace('unit', unit.unitText);
    }

    if (unit.nameLogic.hasChanges) {
      patch.replace('name', unit.name);
    }

    if (unit.aliasesLogic.hasChanges) {
      patch.replace('abbreviations', unit.aliases);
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

    if (
      this.allUnits.any(
        i => i.unit.id !== this.units.unit.id && EditingUnitRow.splitAlias(i.aliases).indexOf(this.units.unitText) > -1
      )
    ) {
      this.units.unitLogic.errorCode = 'FieldDataError_AliasAlreadyExistsinUnit';
      return false;
    }

    return true;
  }

  validateAliasesKey(): boolean {
    const aliasesLogicList = this.units.aliasesLogic.value.split(',');
    for (let index = 0; index < aliasesLogicList.length; index++) {
      const alias = aliasesLogicList[index];

      if (alias.startsWithNonNumber()) {
        this.units.aliasesLogic.errorCode = 'FieldDataError_MustBeginWithNonNumberAlias';
        return false;
      }

      const res = alias.isAlphaNumericWithNoSpaceUnit();
      if (res) {
        this.units.aliasesLogic.errorCode = 'FieldDataError_FieldMustBeSpecialAlias';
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

    let units = this.allUnits.filter(
      i => i.unit.id !== this.units.unit.id && EditingUnitRow.splitAlias(this.units.aliases).indexOf(i.unitText) > -1
    );
    if (units && units.length > 0) {
      this.units.aliasesLogic.errorCode = 'FieldDataError_UnitAliasAlreadyExistsinUnit';
      this.units.aliasesLogic.errorArgs = {
        assetType: EditingUnitRow.joinAlias(units.map(unit => unit.unitText), ', ')
      };
      return false;
    }
    
    if (this.units.aliasesLogic.hasValue && this.units.aliasesLogic.hasChanges) {
      let aliasesList = [...new Set(EditingUnitRow.splitAlias(this.units.aliases).filter(e => e.trim()))];

      if (!this.units.aliasesLogic.hasError) {
        aliasesList = aliasesList.map(alias => {
          if (alias.length > this.consts.maxLengths.aliases) {
            this.units.aliasesLogic.errorCode = 'FieldDataError_UnitAliasMaxCharacter';
          }

          if (
            this.allUnits.any(
              unit =>
                unit.unit.id !== this.units.unit.id &&
                unit.aliasesLogic.hasValue &&
                unit.aliases.split(',').indexOf(alias) > -1
            )
          ) {
            this.units.aliasesLogic.errorCode = 'FieldDataError_UnitAliasAlreadyExists';
          }
          return alias;
        });
      }

      let aliases = EditingUnitRow.joinAlias(aliasesList, ', ');

      if (this.units.aliasesLogic.value !== aliases) {
        this.units.aliasesLogic.setValueDirect(aliases);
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

  get isSystemDisabled(): boolean {
    if (this.units.unitSystemId === this.noneUnitSystemId) {
      return true;
    }
    return false;
  }

  onChangeType(unitTypeId: string) {
    this.units.unitTypeId = unitTypeId;
    this.units.defaultConversionUnitID = this.units.targetUnitID = undefined;
    this.loadLocalUnitSystems();
    let localUnitSystems = this.localUnitSystems.filter(lus => lus.visible);
    if (localUnitSystems && localUnitSystems.length > 0) {
      let lus = this.localUnitSystems.find(lus => lus.key === this.units.unitSystemId);
      this.onChangeSystem(lus == null || !lus.visible ? localUnitSystems[0].key : this.units.unitSystemId, false);
    }

    this.saveChanges();
  }

  onChangeSystem(unitSystemId: string, saveChanges: boolean = true) {
    this.units.unitSystemId = unitSystemId;
    this.units.defaultConversionUnitID = undefined;

    if (saveChanges) {
      this.saveChanges();
    }
  }

  showDeleteConfirmModal() {
    if (this.unitDeleteConfirmModal) {
      const data = new ConfirmModalData();
      data.width = '400px';

      data.title = LocalizationManager.getElementText('UnitsComponent_DeleteConfirmModal_Title');
      data.paragraphs = [LocalizationManager.getElementText('UnitsComponent_DeleteConfirmModal_Paragraph')];

      data.inputLabel = LocalizationManager.getElementText('UnitsComponent_DeleteConfirmModal_ConfirmTextIndicator');
      data.confirmText = LocalizationManager.getElementText(
        'UnitsComponent_DeleteConfirmModal_ConfirmText'
      ).toLocaleLowerCase();

      data.cancelText = LocalizationManager.getElementText('Generic_Cancel');
      data.okText = LocalizationManager.getElementText('UnitsComponent_DeleteConfirmModal_ConfirmText');

      data.validatorBlur = (logic): boolean => {
        logic.value = logic.value.trim();
        return true;
      };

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

  confirmCancel() {}

  loadLocalUnitSystems() {
    if (
      this.units &&
      this.noneUnitSystemId &&
      this.units.unitTypeId &&
      this.unitTypes &&
      this.unitTypes.length > 0 &&
      this.localUnitSystems &&
      this.localUnitSystems.length > 0
    ) {
      let noneUnitTypes: string[] = ['count', 'money', 'time'];
      let unitType: UnitTypeVM = this.unitTypes.find(ut => ut.id === this.units.unitTypeId);

      if (unitType) {
        let isNoneUnitType = noneUnitTypes.indexOf(unitType.typeName.toLocaleLowerCase()) > -1;
        this.localUnitSystems.forEach(item => {
          item.visible = isNoneUnitType ? item.key === this.noneUnitSystemId : item.key !== this.noneUnitSystemId;
        });
      }
    }
  }
}
