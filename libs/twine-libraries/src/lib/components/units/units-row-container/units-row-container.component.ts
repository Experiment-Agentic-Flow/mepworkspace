import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { DropdownItem, BsBaseItem } from '../../../common/BaseDropdown';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { EditingUnitRow } from '../../../../../../../apps/twineui/src/app/viewModel/unit';
import { UnitsFacade } from '@hcworkspace/twine-persist';
import { TextInputComponent } from '../../../common/textinput/TextInputComponent';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { UnitSystemVM } from '../../../../../../../apps/twineui/src/app/viewModel/unitsystem';
import { UnitTypeVM } from '../../../../../../../apps/twineui/src/app/viewModel/unittype';
import { BsConfirmModalComponent } from '../../../common/modals/bs-confirm-modal.component';
import { Key } from 'wijmo/wijmo';
import { SnackbarService } from '../../../common/snackbar/SnackbarService';
import { BsComboBoxComponent } from '../../../common/BsComboBoxComponent';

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
  @Input('units') set setUnits(value: EditingUnitRow) {
    if (value) {
      this.units = value;
      this.units.saveChanges = this.saveChanges.bind(this);
      this.units.validateUnitBlur = this.validateUnitBlur.bind(this);
      this.units.validateAliasesBlur = this.validateAliasesBlur.bind(this);
      this.loadLocalUnitSystems();
    }
  }
  @Input() allUnits: EditingUnitRow[];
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
  @Input('divUnitRow') set setDivUnitRow(value: HTMLElement) {
    if (value) {
      this.units.divUnitRow = value;
    }
  }

  @ViewChild('textUnit', { static: false })
  set setTextCode(value: TextInputComponent) {
    if (this.units) {
      this.units.unitInput = value;
    }
  }

  @ViewChild('unitDeleteConfirmModal', { static: true }) unitDeleteConfirmModal: BsConfirmModalComponent;
  @Output() onNewRowDelete: EventEmitter<EditingUnitRow> = new EventEmitter();

  units: EditingUnitRow;
  unitTypes: UnitTypeVM[];
  unitSystems: UnitSystemVM[];
  moreItems: DropdownItem[] = [];
  consts = UnitComponentConsts;
  isExpand: boolean = true;
  noneUnitSystemId: string;
  localUnitSystems: BsBaseItem[] = [];
  localUnitTypes: BsBaseItem[] = [];

  constructor(private unitsFacade: UnitsFacade,
    private readonly _snackbarService: SnackbarService) { }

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

    if (this.units.isExpanded) {
      setTimeout(() => {
        let divUnitRow = this.units.divUnitRow;
        if (divUnitRow) {
          divUnitRow.scrollIntoView();
        }
      }, 0);
    }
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

  saveChanges() {
    if (!this.isDisabled && !this.units.unitHasError) {
      if (this.units.isNewUnit) {
        this.units.isCreateSave = true;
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
      this.units.unitLogic.errorCode = 'FieldDataError_UnitMustBeginWithNonNumber';
      return false;
    }

    const res = this.units.unitLogic.value.isAlphaNumericWithSpace1();
    if (res) {
      this.units.unitLogic.errorCode = 'FieldDataError_FieldMustBeSpecialUnit';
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

    if (this.units.unitLogic.dirty && !this.units.unitLogic.hasError) {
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

    if (
      this.allUnits.any(
        i => !i.unit.isDeleted && i.unit.id !== this.units.unit.id && i.unitText === this.units.unitText
      )
    ) {
      this.units.unitLogic.errorCode = 'FieldDataError_UnitAlreadyExists';
      return false;
    }

    let units = this.allUnits.find(i =>  !i.unit.isDeleted && i.unit.id !== this.units.unit.id && EditingUnitRow.splitAlias(i.aliases).indexOf(this.units.unitText) > -1);
    if (units) {
      this.units.unitLogic.errorCode = 'FieldDataError_UnitAliasAlreadyExistsinUnit';
      this.units.unitLogic.errorArgs = {
        assetType: units.unitText
      };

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

      const res = alias.isAlphaNumericWithSpace1();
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
      i => !i.unit.isDeleted && i.unit.id !== this.units.unit.id && EditingUnitRow.splitAlias(this.units.aliases).indexOf(i.unitText) > -1
    );
    if (units && units.length > 0) {
      this.units.aliasesLogic.errorCode = 'FieldDataError_UnitAliasAlreadyExists';
      this.units.aliasesLogic.errorArgs = {
        assetType: EditingUnitRow.joinAlias(units.map(unit => unit.unitText), ', ')
      };
      return false;
    }

    if (this.units.aliasesLogic.hasValue) {
      //if (this.units.aliasesLogic.hasChanges) {
        let aliasesList = [...new Set(EditingUnitRow.splitAlias(this.units.aliases).filter(e => e.trim()))];

        if (!this.units.aliasesLogic.hasError) {
          aliasesList = aliasesList.map(alias => {
            if (alias.length > this.consts.maxLengths.aliases) {
              this.units.aliasesLogic.errorCode = 'FieldDataError_UnitAliasMaxCharacter';
            }

            if (
              this.allUnits.any(
                unit =>
                  !unit.unit.isDeleted &&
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
     else {
      if (this.units.aliasesLogic.value !== this.units.aliases) {
        this.units.aliasesLogic.setValueDirect(this.units.aliases);
      }
    }

    // For empty space check
    if (!this.units.aliasesLogic.hasValue && this.units.aliasesLogic.value) {
      let value = this.units.aliasesLogic.value.trim();
      this.units.aliasesLogic.value = value;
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
    if (this.units.pendingDelete || this._snackbarService.entry != undefined) {
      return true;
    }

    if (this.units.isNewUnit) {
      return this.units.isCreateSave;
    }

    if (this.units.unitHasError) {
      return false;
    }

    return this.allUnits.any(
      units => !units.unit.isDeleted && units.unit.id !== this.units.unit.id && (units.isNewUnit || units.unitHasError || units.pendingDelete || units.pendingRestore)
    );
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

  onMoreMenuItem(key: string) {
    if (key === MoreKeys.Delete) {
      if (this.units.isNewUnit) {
        this.onNewRowDelete.emit(this.units);
      } else {
        if (
          this.allUnits.any(
            u =>
              (u.unit.targetUnitID === this.units.unit.id || u.unit.defaultConversionUnitID === this.units.unit.id) &&
              !u.unit.isDeleted &&
              u.unit.id != this.units.unit.id
          )
        ) {
          if (this.units.showCantDeleteModal) {
            this.units.showCantDeleteModal();
          }
        } else {
          this.units.pendingDelete = true;
          this.deleteUnit();
        }
      }
    }
  }

  deleteUnit() {
    this.unitsFacade.deleteUnit(this.units.unit.id);
  }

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

  onUnitsRowFocusOut(event: FocusEvent) {
    if (this.units.isNewUnit && this.units.isCreateSave) {
      this.units.lastFocusElement = (event.relatedTarget as HTMLElement);
    }
  }
}
