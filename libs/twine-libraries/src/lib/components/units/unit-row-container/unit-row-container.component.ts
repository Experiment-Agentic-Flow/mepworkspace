import { Component, OnInit, Input, ViewChild, Output, EventEmitter, ElementRef } from '@angular/core';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { DropdownItem, BsBaseItem } from '../../../common/BaseDropdown';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { EditingUnitRow, UnitOfMeasureToFrom, UnitVM } from '../../../../../../../apps/twineui/src/app/viewModel/unit';
import { UnitsFacade } from '@hcworkspace/twine-persist';
import { TextInputComponent } from '../../../common/textinput/TextInputComponent';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { UnitSystemVM } from '../../../../../../../apps/twineui/src/app/viewModel/unitsystem';
import { UnitTypeVM } from '../../../../../../../apps/twineui/src/app/viewModel/unittype';
import { Key } from '@grapecity/wijmo';
import { SnackbarService } from '../../../common/snackbar/SnackbarService';
import { SnackbarEntryMessageType, SnackbarEntryActionType } from '../../../common/snackbar/SnackbarEntry';
import { TranslocoService } from '@ngneat/transloco';
import { takeUntil, filter } from 'rxjs/operators';
import { Subject } from 'rxjs';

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
  selector: 'hcworkspace-unit-row-container',
  templateUrl: './unit-row-container.component.html',
  styleUrls: ['./unit-row-container.component.scss']
})
export class UnitRowContainerComponent implements OnInit {
  @Input('unit') set setUnit(value: EditingUnitRow) {
    if (value) {
      this.unit = value;
      this.loadLocalUnitSystems();
      this.loadDefaultTargetUnits();
      this.checkIsAssoicatedUnit();
    }
  }
  @Input('allUnits') set setAllUnits(value: EditingUnitRow[]) {
    if (value) {
      this.allUnits = value;
      this.loadDefaultTargetUnits();
      this.checkIsAssoicatedUnit();
    }
  }
  @Input('unitTypes') set setUnitTypes(values: UnitTypeVM[]) {
    if (values) {
      this.unitTypes = values;
      this.localUnitTypes = this.unitTypes.map(ut => {
        let item = new BsBaseItem(ut.localizedTypeName);
        item.key = ut.id;
        item.text = ut.localizedTypeName;
        item.icon = ut.iconName;
        return item;
      });
      this.loadLocalUnitSystems();
    }
  }
  @Input('unitSystems') set setUnitSystems(values: UnitSystemVM[]) {
    if (values) {
      this.unitSystems = values;

      this.localUnitSystems = this.unitSystems.map(us => {
        let item = new BsBaseItem(us.localizedSystemName);
        item.key = us.id;
        item.visible = true;
        item.disabled = false;
        return item;
      });

      this.unitSystems.sort((us1, us2) =>
        us2.systemName.toLocaleLowerCase().localeCompare(us1.systemName.toLocaleLowerCase())
      );

      let us = this.unitSystems.find(us => us.systemName.toLocaleLowerCase() === 'none');

      if (us) {
        this.noneUnitSystemId = us.id;
      }

      this.loadLocalUnitSystems();
    }
  }
  @Input('divUnitRow') set setDivUnitRow(value: HTMLElement) {
    if (value) {
      this.unit.divUnitRow = value;
    }
  }
  @Output() onNewRowDelete: EventEmitter<EditingUnitRow> = new EventEmitter();

  @ViewChild('textUnit', { static: false })
  set setTextUnit(value: TextInputComponent) {
    this.unit.unitInput = value;
  }
  @ViewChild('textAliases', { static: false })
  set setTextAliases(value: TextInputComponent) {
    this.unit.aliasesInput = value;
  }
  @ViewChild('textName', { static: false })
  set setTextName(value: TextInputComponent) {
    this.unit.nameInput = value;
  }
  @ViewChild('unitRowContainer', { static: false }) unitRowContainer: ElementRef;
  @ViewChild('unitRowExpandCollapse', { static: false }) unitRowExpandCollapse: ElementRef;

  unit: EditingUnitRow;
  allUnits: EditingUnitRow[];
  unitTypes: UnitTypeVM[];
  unitSystems: UnitSystemVM[];
  moreItems: DropdownItem[] = [];
  consts = UnitComponentConsts;
  isExpand: boolean = true;
  noneUnitSystemId: string;
  localUnitSystems: BsBaseItem[] = [];
  localUnitTypes: BsBaseItem[] = [];
  defaultConversionUnits: UnitVM[];
  targetUnits: UnitVM[];
  unitRowPageX: number;
  unitRowPageY: number;
  private unsubscribe = new Subject<void>();

  constructor(
    private unitsFacade: UnitsFacade,
    private readonly _snackbarService: SnackbarService,
    private translation: TranslocoService
  ) {}

  ngOnInit() {
    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.loadMoreMenu();
    });

    this.translation.events$
      .pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.loadMoreMenu();
      });

    this.unit.unitLogic.validateKey = () => this.validateUnitKey();
    this.unit.unitLogic.validateBlur = () => this.validateUnitBlur();

    this.unit.nameLogic.validateKey = () => this.validateNameKey();
    this.unit.nameLogic.validateBlur = () => this.validateNameBlur();

    this.unit.aliasesLogic.validateKey = () => this.validateAliasesKey();
    this.unit.aliasesLogic.validateBlur = () => this.validateAliasesBlur();
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  loadMoreMenu() {
    this.moreItems.clear();

    var moreMenuItems = new DropdownItem(this.translation.translate('delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreItems.push(moreMenuItems);
  }
  toggleExpandUnit() {
    if (!this.isDisabled) {
      this.unit.isExpanded = !this.unit.isExpanded;

      if (this.unit.isExpanded) {
        this.allUnits.forEach(unit => {
          unit.isExpanded = unit.unit.id === this.unit.unit.id;
        });

        setTimeout(() => {
          let divUnitRow = this.unit.divUnitRow;
          if (divUnitRow) {
            divUnitRow.scrollIntoView();
          }
        }, 0);
      }
    }
  }

  get toolTipUnitName() {
    return this.unit.unitLogic.hasValue ? this.unit.unitLogic.value.trim() : '';
  }

  get toolTipAliasName() {
    return this.unit.aliasesLogic.hasValue ? this.unit.aliasesLogic.value.trim() : '';
  }

  get toolTipName() {
    return this.unit.nameLogic.hasValue ? this.unit.nameLogic.value.trim() : '';
  }

  onKeyupExpandOrCollapse(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.toggleExpandUnit();
    }
  }

  onKeypressExpandOrCollapse(event: KeyboardEvent) {
    if (event.keyCode === Key.Space) {
      event.stopPropagation();
      event.preventDefault();
    }
  }

  saveChanges() {
    if (!this.isDisabled && !this.unit.unitHasError) {
      if (this.unit.isNewUnit) {
        this.unit.isCreateSave = true;
        this.unit.unit.definition = this.getDefinition(this.unit);
        this.unitsFacade.createUnit(this.unit.toUnitVM().toDto());
      } else {
        this.applyChanges(this.unit);
      }
    }
  }

  applyChanges(unit: EditingUnitRow) {
    let patch = new JsonPatch();

    if (unit.aliasesLogic.hasChanges) {
      patch.replace('abbreviations', unit.aliases);
    }

    if (unit.nameLogic.hasChanges) {
      patch.replace('name', unit.name);
    }

    if (!unit.unit.isBaseUnit && !unit.isAssociatedWithOtherUnit) {
      if (unit.unitLogic.hasChanges) {
        patch.replace('unit', unit.unitText);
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

      let definition = this.getDefinition(unit);

      if (definition !== unit.unit.definition) {
        patch.replace('definition', (unit.unit.definition = definition));
      }
    }
    if (patch.items.length > 0) {
      this.unitsFacade.editUnit(unit.toUnitVM().toDto(), patch);
    }
  }

  get borderBottom() {
    if (this.unit.isNewUnit) {
      return 'none';
    } else {
      return null;
    }
  }

  validateUnitKey(): boolean {
    if (this.unit.unitLogic.value.length > this.consts.maxLengths.unit) {
      this.unit.unitLogic.errorCode = 'fieldMustBeFewerChars';
      this.unit.unitLogic.errorArgs = { maxLength: this.consts.maxLengths.unit };
      return false;
    }

    if (this.unit.unitLogic.value.trim().startsWithNonNumber()) {
      this.unit.unitLogic.errorCode = 'unitMustBeginWithNonNumber';
      return false;
    }

    const res = this.unit.unitLogic.value.trim().isAlphaNumericWithSpace1();
    if (res) {
      this.unit.unitLogic.errorCode = 'fieldMustBeSpecialUnit';
      return false;
    }

    let units = this.allUnits.filter(
      i =>
        !i.unit.isDeleted &&
        // i.unit.id !== this.unit.unit.id &&
        EditingUnitRow.splitAlias(this.unit.aliases).indexOf(i.unitText) > -1
    );

    if (units && units.length > 0) {
      this.unit.aliasesLogic.errorCode = 'unitAliasAlreadyExists';
      this.unit.aliasesLogic.errorArgs = {
        assetType: EditingUnitRow.joinAlias(units.map(unit => unit.unitText), ', ')
      };
      return false;
    } else {
      this.unit.unitLogic.errorCode = '';
      this.unit.aliasesLogic.errorCode = '';
      return true;
    }
  }

  validateUnitBlur(): boolean {
    if (this.isDisabled) {
      return false;
    }

    this.unit.unitLogic.setValueDirect(this.unit.unitText);

    if (this.unit.unitLogic.dirty && !this.unit.unitLogic.hasError) {
      this.unit.sourceUnitLogic.setValueDirect(this.unit.unitLogic.value);
    }

    if (!this.unit.unitLogic.hasValue) {
      this.unit.unitLogic.errorCode = 'fieldIsRequired';
      return false;
    }

    if (
      this.allUnits.any(i => !i.unit.isDeleted && i.unit.id !== this.unit.unit.id && i.unitText === this.unit.unitText)
    ) {
      this.unit.unitLogic.errorCode = 'unitAlreadyExists';
      return false;
    }

    let units = this.allUnits.find(
      i =>
        !i.unit.isDeleted &&
        i.unit.id !== this.unit.unit.id &&
        EditingUnitRow.splitAlias(i.aliases).indexOf(this.unit.unitText) > -1
    );
    if (units) {
      this.unit.unitLogic.errorCode = 'unitAliasAlreadyExistsinUnit';
      this.unit.unitLogic.errorArgs = {
        assetType: units.unitText
      };

      return false;
    }
    return true;
  }

  validateAliasesKey(): boolean {
    const aliasesLogicList = this.unit.aliasesLogic.value.split(',');
    for (let index = 0; index < aliasesLogicList.length; index++) {
      const alias = aliasesLogicList[index].trim();

      if (alias.startsWithNonNumber()) {
        this.unit.aliasesLogic.errorCode = 'mustBeginWithNonNumberAlias';
        return false;
      }

      if (alias.isAlphaNumericWithSpace1()) {
        this.unit.aliasesLogic.errorCode = 'fieldMustBeSpecialAlias';
        return false;
      }
    }

    this.unit.aliasesLogic.errorCode = '';
    return true;
  }

  validateAliasesBlur(): boolean {
    if (this.isDisabled) {
      return false;
    }

    if (this.unit.aliasesLogic.hasValue) {
      let aliasesList = [...new Set(EditingUnitRow.splitAlias(this.unit.aliases).filter(e => e.trim()))];

      let aliases = EditingUnitRow.joinAlias(aliasesList, ', ');

      if (this.unit.aliasesLogic.value !== aliases) {
        this.unit.aliasesLogic.setValueDirect(aliases);
      }

      if (this.unit.aliasesLogic.hasError) {
        return false;
      }

      let units = this.allUnits.filter(
        i =>
          !i.unit.isDeleted &&
          // i.unit.id !== this.unit.unit.id &&
          EditingUnitRow.splitAlias(this.unit.aliases).indexOf(i.unitText) > -1
      );

      if (units && units.length > 0) {
        this.unit.aliasesLogic.errorCode = 'unitAliasAlreadyExists';
        this.unit.aliasesLogic.errorArgs = {
          assetType: EditingUnitRow.joinAlias(units.map(unit => unit.unitText), ', ')
        };
        return false;
      }

      aliasesList.forEach(alias => {
        if (alias.length > this.consts.maxLengths.aliases) {
          this.unit.aliasesLogic.errorCode = 'unitAliasMaxCharacter';
          return;
        }

        if (
          this.allUnits.any(
            unit =>
              !unit.unit.isDeleted &&
              unit.unit.id !== this.unit.unit.id &&
              unit.aliasesLogic.hasValue &&
              unit.aliases.split(',').indexOf(alias) > -1
          )
        ) {
          this.unit.aliasesLogic.errorCode = 'unitAliasAlreadyExists';
          return;
        }
      });
    } else {
      if (this.unit.aliasesLogic.value !== '') {
        this.unit.aliasesLogic.setValueDirect('');
      }
    }

    return true;
  }

  validateNameKey(): boolean {
    if (this.unit.nameLogic.value.length > this.consts.maxLengths.name) {
      this.unit.nameLogic.errorCode = 'fieldMustBeFewerChars';
      this.unit.nameLogic.errorArgs = { maxLength: this.consts.maxLengths.name };
      return false;
    }

    this.unit.nameLogic.errorCode = '';
    return true;
  }

  validateNameBlur(): boolean {
    if (this.isDisabled) {
      return false;
    }

    if (this.unit.nameLogic.value !== this.unit.name) {
      this.unit.nameLogic.setValueDirect(this.unit.name);
    }

    return true;
  }

  get isDisabled(): boolean {
    if (
      this.unit.pendingDelete ||
      (this._snackbarService.entry != undefined &&
        this._snackbarService.entry.actionType === SnackbarEntryActionType.Undo)
    ) {
      return true;
    }

    if (this.unit.unitHasError) {
      return false;
    }

    if (this.unit.isNewUnit) {
      return this.unit.isCreateSave;
    }

    return this.allUnits.any(
      unit =>
        !unit.unit.isDeleted &&
        unit.unit.id !== this.unit.unit.id &&
        (unit.isNewUnit || unit.unitHasError || unit.pendingDelete || unit.pendingRestore)
    );
  }

  onChangeType(unitTypeId: string) {
    this.unit.unitTypeId = unitTypeId;
    this.unit.targetUnitID = undefined;
    this.loadLocalUnitSystems();
    let localUnitSystems = this.localUnitSystems.filter(lus => lus.visible);
    let lus = this.localUnitSystems.find(lus => lus.key === this.unit.unitSystemId);
    this.onChangeSystem(lus == null || !lus.visible ? localUnitSystems[0].key : this.unit.unitSystemId, false);

    setTimeout(() => {
      this.loadDefaultTargetUnits();

      setTimeout(() => {
        this.unit.defaultConversionUnitID =
          this.defaultConversionUnits && this.defaultConversionUnits.length > 0
            ? this.defaultConversionUnits[0].id
            : undefined;
        this.unit.targetUnitID = this.targetUnits[0].id;
        this.saveChanges();
      }, 0);
    }, 0);
  }

  onChangeSystem(unitSystemId: string, saveChanges: boolean = true) {
    this.unit.unitSystemId = unitSystemId;
    this.unit.defaultConversionUnitID = undefined;

    if (saveChanges) {
      this.unit.isRowSelected = true;
      setTimeout(() => {
        this.loadDefaultConversionUnits();

        setTimeout(() => {
          this.unit.defaultConversionUnitID =
            this.defaultConversionUnits && this.defaultConversionUnits.length > 0
              ? this.defaultConversionUnits[0].id
              : undefined;
          this.saveChanges();
        }, 0);
      }, 0);
    }
  }

  onMoreMenuItem(key: string) {
    if (key === MoreKeys.Delete) {
      if (this.unit.isNewUnit) {
        this.onNewRowDelete.emit(this.unit);
      } else {
        if (
          this.allUnits.any(
            u =>
              (u.targetUnitID === this.unit.unit.id || u.unit.defaultConversionUnitID === this.unit.unit.id) &&
              !u.unit.isDeleted &&
              u.unit.id != this.unit.unit.id
          )
        ) {
          if (this.unit.showCantDeleteModal) {
            this.unit.showCantDeleteModal();
          }
        } else {
          this.unit.pendingDelete = true;
          this.deleteUnit();
        }
      }
    }
  }

  deleteUnit() {
    this.unitsFacade.deleteUnit(this.unit.unit.id);
  }

  loadLocalUnitSystems() {
    if (
      this.unit &&
      this.noneUnitSystemId &&
      this.unit.unitTypeId &&
      this.unitTypes &&
      this.unitTypes.length > 0 &&
      this.localUnitSystems &&
      this.localUnitSystems.length > 0
    ) {
      let noneUnitTypes: string[] = ['count', 'money', 'time'];
      let unitType: UnitTypeVM = this.unitTypes.find(ut => ut.id === this.unit.unitTypeId);

      if (unitType) {
        let isNoneUnitType = noneUnitTypes.indexOf(unitType.typeName.toLocaleLowerCase()) > -1;
        this.localUnitSystems.forEach(item => {
          item.visible = isNoneUnitType ? item.key === this.noneUnitSystemId : item.key !== this.noneUnitSystemId;
        });
      }
    }
  }

  loadDefaultConversionUnits() {
    if (this.unit.unitSystemId !== this.noneUnitSystemId) {
      this.defaultConversionUnits = this.targetUnits.filter(
        au => !au.isDeleted && au.unitSystemId !== this.unit.unitSystemId
      );
    } else {
      this.defaultConversionUnits = [];
    }
  }

  loadDefaultTargetUnits() {
    if (this.allUnits && this.allUnits.length > 0 && this.unit) {
      this.targetUnits = this.allUnits
        .filter(
          au => !au.unit.isDeleted && au.unit.id !== this.unit.unit.id && au.unit.unitTypeId === this.unit.unitTypeId
        )
        .map(u => u.unit);
      this.loadDefaultConversionUnits();
    }
  }

  onUnitRowFocus(event: FocusEvent, focusNeeded: boolean = false) {
    if (!this.isDisabled) {
      this.unit.isRowSelected = true;

      if (this.unitRowPageX && this.unitRowPageX && focusNeeded) {
        setTimeout(() => {
          let element = document.elementFromPoint(this.unitRowPageX, this.unitRowPageY) as HTMLElement;

          if (element) {
            element.click();
            element.focus();
          }

          this.unitRowPageX = undefined;
          this.unitRowPageY = undefined;
        }, 0);
      }
    } else {
      let unit = this.allUnits.find(unit => unit.unitHasError);

      if (unit) {
        unit.setFocusOnErrorElement();
      }
    }
  }

  onUnitRowFocusOut(event: FocusEvent) {
    if (this.unit.isNewUnit && this.unit.isCreateSave) {
      this.unit.lastFocusElement = event.relatedTarget as HTMLElement;
    }

    let isCurrentRowElement: boolean =
      event.relatedTarget != null &&
      this.unitRowContainer != null &&
      this.unitRowContainer.nativeElement != null &&
      this.unitRowContainer.nativeElement.contains(event.relatedTarget as HTMLElement);

    if (!this.unit.unitHasError) {
      this.unit.isRowSelected = isCurrentRowElement;
    }
  }

  onUnitRowMouseDown(event: MouseEvent) {
    this.unitRowPageX = event.pageX;
    this.unitRowPageY = event.pageY;
  }

  get unitType(): UnitTypeVM {
    if (this.unit && this.unit.unit && this.unit.unit.unitTypeId) {
      let unitType = this.unitTypes.find(ut => ut.id === this.unit.unit.unitTypeId);
      if (unitType) {
        return unitType;
      }
    }

    return undefined;
  }

  get unitSystemName(): string {
    if (this.unit && this.unit.unit && this.unit.unit.unitSystemId) {
      let unitSystem = this.unitSystems.find(us => us.id === this.unit.unit.unitSystemId);
      if (unitSystem) {
        return unitSystem.localizedSystemName;
      }
    }

    return '';
  }

  get isEditable(): boolean {
    return this.unit.isExpanded || this.unit.isRowSelected;
  }

  checkIsAssoicatedUnit() {
    if (this.unit && !this.unit.isNewUnit && this.allUnits && this.allUnits.length > 0) {
      this.unit.isAssociatedWithOtherUnit = this.allUnits.any(unit => {
        let utf = new UnitOfMeasureToFrom();
        utf.fromDefinition(unit.unit.definition, undefined);
        return (
          !unit.unit.isDeleted &&
          (unit.defaultConversionUnitID === this.unit.unit.id || utf.toCode === this.unit.unit.unit)
        );
      });
    }
  }

  getDefinition(unit: EditingUnitRow): string {
    let utf = new UnitOfMeasureToFrom();
    utf.fromFactor = unit.sourceValueLogic.floatingPointValue;
    utf.toFactor = unit.targetValueLogic.floatingPointValue;
    utf.toCode = this.allUnits.find(u => u.unit.id == unit.targetUnitID).unit.unit;

    return utf.toDefinition();
  }
}
