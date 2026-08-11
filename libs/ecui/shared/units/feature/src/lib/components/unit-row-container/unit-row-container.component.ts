import {
  Component,
  OnInit,
  Input,
  ViewChild,
  Output,
  EventEmitter,
  ElementRef,
  OnDestroy,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  UnitsFacade,
  EditingUnitRow,
  UnitOfMeasureToFrom,
  UnitService,
  UnitTypeTypeName,
  UnitSystemName,
} from '@hcworkspace/ecui/shared/units/data-access';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { TranslocoService, TranslocoDirective } from '@jsverse/transloco';
import { takeUntil, filter } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { UnitType as UnitTypeVM } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitSystem as UnitSystemVM } from '@hcworkspace/ecui/shared/units/data-access';
import { Unit as UnitVM } from '@hcworkspace/ecui/shared/units/data-access';
import {
  BsBaseItem,
  TextInputComponent,
  DropdownItem,
  SnackbarService,
  MoreKeys,
  SnackbarEntryActionType,
  KeyboardEventKey,
  SnackbarEntryMessageType,
  BsComboBoxComponent,
  MoreMenuComponent,
} from '@hcworkspace/ecui/ui-common';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { UnitDto } from '@hcworkspace/ecui/shared/units/data-access';
import { NgClass } from '@angular/common';
import { UnitRowExpandedComponent } from '../unit-row-expanded/unit-row-expanded.component';

export const UnitComponentConsts = {
  maxLengths: {
    code: UnitDto.constraints.code.maxLength,
    name: UnitDto.constraints.name.maxLength,
    //aliases: 15
  },
  minLengths: {
    code: UnitDto.constraints.code.minLength,
    name: UnitDto.constraints.name.minLength,
  },
  //key: 'unit'
};

@Component({
  selector: 'twineworkspace-unit-row-container',
  templateUrl: './unit-row-container.component.html',
  styleUrls: ['./unit-row-container.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    TranslocoDirective,
    NgClass,
    TextInputComponent,
    BsComboBoxComponent,
    MoreMenuComponent,
    UnitRowExpandedComponent,
  ],
})
export class UnitRowContainerComponent implements OnInit, OnDestroy {
  @Input('unitRow') set setUnit(value: EditingUnitRow) {
    if (value) {
      this.unitRow = value;
      this.loadLocalUnitSystems();
      this.loadDefaultTargetUnits();
      this.loadDefaultConversionUnits();
      this.checkIsAssoicatedUnit();
    }
  }
  @Input('allUnitRows') set setAllUnits(value: EditingUnitRow[]) {
    if (value) {
      this.allUnitRows = value;
      this.loadDefaultTargetUnits();
      this.loadDefaultConversionUnits();
      this.checkIsAssoicatedUnit();
    }
  }
  @Input('unitTypes') set setUnitTypes(values: UnitTypeVM[]) {
    if (values) {
      this.unitTypes = values;
      this.localUnitTypes = this.unitTypes.map((ut) => {
        const item = new BsBaseItem(ut.localizedTypeName);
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

      this.localUnitSystems = this.unitSystems.map((us) => {
        const item = new BsBaseItem(us.localizedSystemName);
        item.key = us.id;
        item.visible = true;
        item.disabled = false;
        return item;
      });

      this.unitSystems.sort((us1, us2) => FieldUtils.compareStrings(us2.systemName, us1.systemName));

      const us = this.unitSystems.find((us) => us.systemName === UnitSystemName.None);

      if (us) {
        this.noneUnitSystemId = us.id;
      }

      this.loadLocalUnitSystems();
    }
  }
  @Input('divUnitRow') set setDivUnitRow(value: HTMLElement) {
    if (value) {
      this.unitRow.divUnitRow = value;
    }
  }
  @Output() newRowDelete: EventEmitter<EditingUnitRow> = new EventEmitter();
  @Output() hasError: EventEmitter<boolean> = new EventEmitter();

  @ViewChild('textUnit')
  set setTextUnit(value: TextInputComponent) {
    this.unitRow.unitInput = value;
  }
  @ViewChild('textAliases')
  set setTextAliases(value: TextInputComponent) {
    this.unitRow.aliasesInput = value;
  }
  @ViewChild('textName')
  set setTextName(value: TextInputComponent) {
    this.unitRow.nameInput = value;
  }
  @ViewChild('unitRowContainer') unitRowContainer: ElementRef;
  @ViewChild('unitRowExpandCollapse') unitRowExpandCollapse: ElementRef;

  unitRow: EditingUnitRow;
  allUnitRows: EditingUnitRow[];
  unitTypes: UnitTypeVM[];
  unitSystems: UnitSystemVM[];
  moreItems: DropdownItem[] = [];
  consts = UnitComponentConsts;
  isExpand = true;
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
    //public unitService: UnitService,
    private readonly _snackbarService: SnackbarService,
    private translation: TranslocoService
  ) {}

  ngOnInit() {
    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.loadMoreMenu();
    });

    this.translation.events$
      .pipe(filter((e) => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.loadMoreMenu();
      });

    this.unitRow.codeLogic.validateKey = () => this.validateUnitKey();
    this.unitRow.codeLogic.validateBlur = () => this.validateUnitBlur();

    this.unitRow.nameLogic.validateKey = () => this.validateNameKey();
    this.unitRow.nameLogic.validateBlur = () => this.validateNameBlur();

    this.unitRow.aliasesLogic.validateKey = () => this.validateAliasesKey();
    this.unitRow.aliasesLogic.validateBlur = () => this.validateAliasesBlur();
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  loadMoreMenu() {
    this.moreItems.clear();

    const moreMenuItems = new DropdownItem(this.translation.translate('delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreItems.push(moreMenuItems);
  }
  toggleExpandUnit() {
    if (!this.isDisabled) {
      this.unitRow.isExpanded = !this.unitRow.isExpanded;

      if (this.unitRow.isExpanded) {
        this.allUnitRows.forEach((unit) => {
          unit.isExpanded = unit.unit.id === this.unitRow.unit.id;
        });

        setTimeout(() => {
          const divUnitRow = this.unitRow.divUnitRow;
          if (divUnitRow) {
            divUnitRow.scrollIntoView();
          }
        }, 0);
      }
    }
  }

  get toolTipUnitName() {
    return this.unitRow.codeLogic.hasValue ? this.unitRow.codeLogic.value.trim() : '';
  }

  get toolTipAliasName() {
    return this.unitRow.aliasesLogic.hasValue ? this.unitRow.aliasesLogic.value.trim() : '';
  }

  get toolTipName() {
    return this.unitRow.nameLogic.hasValue ? this.unitRow.nameLogic.value.trim() : '';
  }

  onKeyupExpandOrCollapse(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.toggleExpandUnit();
    }
  }

  onKeypressExpandOrCollapse(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Space) {
      event.stopPropagation();
      event.preventDefault();
    }
  }

  aliasCodesChanged() {
    const codes = UnitVM.parseAliasCodes(this.unitRow.aliasesLogic.value.trim());
    const backToString = UnitVM.stringifyAliasCodes(codes);
    if (backToString !== this.unitRow.unit.aliasCodes) {
      this.saveChanges();
    }
  }

  saveChanges() {
    if (!this.isDisabled && !this.unitRow.unitHasError) {
      if (this.unitRow.isNewUnit) {
        this.unitRow.isCreateSave = true;
        this.unitRow.unit.definition = this.getDefinition(this.unitRow);
        this.unitsFacade.createUnit(this.unitRow.toUnitVM().toDto());
        /*
        let dto = this.unitRow.toUnitVM(this.unitTypes).toDto();
        this.unitService.add(dto).subscribe(
          (result: UnitDto) => {
            if (result) {
              this.unitRow.unit.id = result.id;
              UnitVM.copyConvertAndDimension(this.unitRow.unit, result);

              this.showSnackbar(
                this.translation.translate('units.addSuccess'),
                SnackbarEntryMessageType.Success,
                SnackbarEntryActionType.None
              );
            }
          },
          error => {
            if (error) {
              this.showSnackbar(
                "Save Failed", // TODO: LOC //this.translation.translate('units.deleteSuccess'),
                SnackbarEntryMessageType.Error,
                SnackbarEntryActionType.None
              );

            }

          });
      */
      } else {
        this.applyChanges(this.unitRow);
      }
    }
    const index = this.allUnitRows.findIndex((unit) => unit === this.unitRow);
    const isSpaceNeeded = this.unitRow.unitHasError && this.allUnitRows.length - 1 === index ? true : false;
    this.hasError.emit(isSpaceNeeded);
  }

  applyChanges(unitRow: EditingUnitRow) {
    const patch = new JsonPatch();
    if (!this.unitRow.aliasesLogic.hasError && this.unitRow.aliasesLogic.value !== this.unitRow.unit.aliasCodes) {
      patch.replace('/aliasCodes', unitRow.aliasCodes);
    }

    if (unitRow.nameLogic.value !== this.unitRow.unit.name) {
      patch.replace('name', unitRow.name);
    }

    if (!unitRow.unit.isBaseUnit && !unitRow.isAssociatedWithOtherUnit) {
      if (unitRow.codeLogic.value !== this.unitRow.unit.code) {
        patch.replace('code', unitRow.unitCode);
      }

      if (unitRow.unitType.id !== unitRow.unit.unitType.id) {
        patch.replace('unitTypeId', unitRow.unitType.id);

        let unitType = this.unitTypes.find((ut) => ut.id == unitRow.unitType.id);

        if (unitType) {
          patch.replace('dimensionLength', unitType.dimensionLength);
          patch.replace('dimensionTime', unitType.dimensionTime);
          patch.replace('dimensionWeight', unitType.dimensionWeight);
          patch.replace('dimensionMoney', unitType.dimensionMoney);
        }
      }

      if (unitRow.unitSystem.id !== unitRow.unit.unitSystem.id) {
        patch.replace('unitSystemId', unitRow.unitSystem.id);
      }

      if (unitRow.defaultConversionUnitCode !== undefined) {
        if (unitRow.defaultConversionUnitCode !== unitRow.unit.defaultConversionUnitCode) {
          patch.replace('defaultConversionUnitCode', unitRow.defaultConversionUnitCode);
        }
      }
      const definition = this.getDefinition(unitRow);

      if (definition !== unitRow.unit.definition) {
        patch.replace('definition', definition);
        unitRow.unit.definition = definition;
      }
    }

    if (patch.items.length > 0) {
      this.unitsFacade.editUnit(unitRow.toUnitVM().toDto(), patch);
      /*
      this.unitService.update(unitRow.unit.id, patch).subscribe(
        (result: UnitDto) => {
          if (result)
            UnitVM.copyConvertAndDimension(unitRow.unit, result);
        },
        error => {
          if (error) {
            this.showSnackbar(
              "Update Failed", // TODO: LOC //this.translation.translate('units.deleteSuccess'),
              SnackbarEntryMessageType.Error,
              SnackbarEntryActionType.None
            );
         }
      });
    */
    }
  }

  get borderBottom() {
    if (this.unitRow.isNewUnit) {
      return 'none';
    } else {
      return null;
    }
  }

  validateUnitKey(): boolean {
    if (this.unitRow.codeLogic.value.length > this.consts.maxLengths.code) {
      this.unitRow.codeLogic.errorCode = 'fieldMustBeFewerChars';
      this.unitRow.codeLogic.errorArgs = { maxLength: this.consts.maxLengths.code };
      return false;
    }

    if (this.unitRow.codeLogic.value.trim().startsWithNumber()) {
      this.unitRow.codeLogic.errorCode = 'unitMustBeginWithNonNumber';
      return false;
    }

    const res = this.unitRow.codeLogic.value.trim().isAlphaNumericWithSpace1();
    if (res) {
      this.unitRow.codeLogic.errorCode = 'fieldMustBeSpecialUnit';
      return false;
    }

    this.unitRow.codeLogic.errorCode = '';
  }

  validateUnitBlur(): boolean {
    if (this.isDisabled) {
      return false;
    }

    this.unitRow.codeLogic.setValueDirect(this.unitRow.unitCode);

    if (this.unitRow.codeLogic.dirty && !this.unitRow.codeLogic.hasError) {
      this.unitRow.sourceCodeLogic.setValueDirect(this.unitRow.codeLogic.value);
    }

    if (!this.unitRow.codeLogic.hasValue) {
      this.unitRow.codeLogic.errorCode = 'fieldIsRequired';
      return false;
    }

    if (
      this.allUnitRows.some(
        (i) => !i.unit.isDeleted && i.unit.id !== this.unitRow.unit.id && i.unitCode === this.unitRow.unitCode
      )
    ) {
      this.unitRow.codeLogic.errorCode = 'unitAlreadyExists';
      return false;
    }

    // oddly enough, we do want to allow the aliaseCodes to contain the primary code.  This is so the user can
    // effectively swap an alias and primary without breaking other references.  The would add the primary code to the aliases, and then
    // change the primary code to one of the original aliases, and then delete that original alias
    //if (EditingUnitRow.splitAlias(this.unitRow.aliasCodes).indexOf(this.unitRow.unitCode) > -1) {
    //  this.unitRow.aliasesLogic.errorCode = 'unitAliasAlreadyExists';
    //  return false;
    //} else {
    if (this.unitRow.aliasesLogic.errorCode === 'unitAliasAlreadyExists') {
      this.unitRow.aliasesLogic.errorCode = '';
    }
    //}

    const units = this.allUnitRows.find(
      (i) =>
        !i.unit.isDeleted &&
        i.unit.id !== this.unitRow.unit.id &&
        UnitVM.parseAliasCodes(i.aliasCodes).indexOf(this.unitRow.unitCode) > -1
    );
    if (units) {
      this.unitRow.codeLogic.errorCode = 'unitAliasAlreadyExistsinUnit';
      this.unitRow.codeLogic.errorArgs = {
        assetType: units.unitCode,
      };

      return false;
    }
    return true;
  }

  validateAliasesKey(): boolean {
    const aliasesLogicList = UnitVM.parseAliasCodes(this.unitRow.aliasesLogic.value);
    for (let index = 0; index < aliasesLogicList.length; index++) {
      const alias = aliasesLogicList[index]; //already triumed   .trim();

      if (alias.startsWithNumber()) {
        this.unitRow.aliasesLogic.errorCode = 'mustBeginWithNonNumberAlias';
        return false;
      }

      if (alias.isAlphaNumericWithSpace1()) {
        this.unitRow.aliasesLogic.errorCode = 'fieldMustBeSpecialAlias';
        return false;
      }
    }

    this.unitRow.aliasesLogic.errorCode = '';
    return true;
  }

  validateAliasesBlur(): boolean {
    if (this.isDisabled) {
      return false;
    }

    if (this.unitRow.aliasesLogic.hasValue) {
      const aliasesList = UnitVM.parseAliasCodes(this.unitRow.aliasCodes);

      const aliases = UnitVM.stringifyAliasCodes(aliasesList);

      this.unitRow.aliasesLogic.setValueDirect(aliases);

      if (this.unitRow.aliasesLogic.hasError) {
        return false;
      }

      const units = this.allUnitRows.filter(
        (i) =>
          !i.unit.isDeleted &&
          i.unit.id !== this.unitRow.unit.id &&
          UnitVM.parseAliasCodes(this.unitRow.aliasCodes).indexOf(i.unitCode) > -1
      );

      if (units && units.length > 0) {
        this.unitRow.aliasesLogic.errorCode = 'unitAliasAlreadyExists';
        this.unitRow.aliasesLogic.errorArgs = {
          assetType: UnitVM.stringifyAliasCodes(units.map((unit) => unit.unitCode)),
        };
        return false;
      }

      aliasesList.forEach((alias) => {
        if (alias.length > this.consts.maxLengths.code) {
          this.unitRow.aliasesLogic.errorCode = 'unitAliasMaxCharacter';
          return;
        }

        if (
          this.allUnitRows.some(
            (unit) =>
              !unit.unit.isDeleted &&
              unit.unit.id !== this.unitRow.unit.id &&
              unit.aliasesLogic.hasValue &&
              UnitVM.parseAliasCodes(unit.aliasCodes).indexOf(alias) > -1
          )
        ) {
          this.unitRow.aliasesLogic.errorCode = 'unitAliasAlreadyDefinedInAnotherAlias';
          return;
        }
      });
    } else {
      if (this.unitRow.aliasesLogic.value !== '') {
        this.unitRow.aliasesLogic.setValueDirect('');
      }
    }

    return true;
  }

  validateNameKey(): boolean {
    if (this.unitRow.nameLogic.value.length > this.consts.maxLengths.name) {
      this.unitRow.nameLogic.errorCode = 'fieldMustBeFewerChars';
      this.unitRow.nameLogic.errorArgs = { maxLength: this.consts.maxLengths.name };
      return false;
    }

    this.unitRow.nameLogic.errorCode = '';
    return true;
  }

  validateNameBlur(): boolean {
    if (this.isDisabled) {
      return false;
    }

    if (this.unitRow.nameLogic.value !== this.unitRow.name) {
      this.unitRow.nameLogic.setValueDirect(this.unitRow.name);
    }

    return true;
  }

  get isDisabled(): boolean {
    if (
      this.unitRow.pendingDelete ||
      (this._snackbarService.entry !== undefined &&
        this._snackbarService.entry.actionType === SnackbarEntryActionType.Undo)
    ) {
      return true;
    }

    if (this.unitRow.unitHasError) {
      return false;
    }

    if (this.unitRow.isNewUnit) {
      return this.unitRow.isCreateSave;
    }

    return this.allUnitRows.some(
      (unit) =>
        !unit.unit.isDeleted &&
        unit.unit.id !== this.unitRow.unit.id &&
        (unit.isNewUnit || unit.unitHasError || unit.pendingDelete || unit.pendingRestore)
    );
  }

  onChangeType(unitTypeId: string) {
    let unitType = this.unitTypes.find((ut) => ut.id == unitTypeId);
    this.unitRow.unitType = unitType;

    this.unitRow.targetUnitID = undefined;
    this.loadLocalUnitSystems();
    const localUnitSystems = this.localUnitSystems.filter((lus) => lus.visible);
    const lus = this.localUnitSystems.find((lus) => lus.key === this.unitRow.unitSystem.id);
    this.onChangeSystem(lus == undefined || !lus.visible ? localUnitSystems[0].key : this.unitRow.unitSystem.id, false);

    setTimeout(() => {
      this.loadDefaultTargetUnits();
      this.loadDefaultConversionUnits();

      setTimeout(() => {
        this.unitRow.defaultConversionUnitCode =
          this.defaultConversionUnits && this.defaultConversionUnits.length > 0
            ? this.defaultConversionUnits[0].code
            : undefined;
        this.unitRow.targetUnitID = this.targetUnits.length ? this.targetUnits[0].id : '';
        this.saveChanges();
      }, 0);
    }, 0);
  }

  onChangeSystem(unitSystemId: string, saveChanges: boolean = true) {
    let unitSystem = this.unitSystems.find((us) => us.id == unitSystemId);
    this.unitRow.unitSystem = unitSystem;
    //this.unitRow.unit.unitSystemId = unitSystemId;
    this.unitRow.defaultConversionUnitCode = undefined;

    if (saveChanges) {
      this.unitRow.isRowSelected = true;
      setTimeout(() => {
        this.loadDefaultConversionUnits();

        setTimeout(() => {
          this.unitRow.defaultConversionUnitCode =
            this.defaultConversionUnits && this.defaultConversionUnits.length > 0
              ? this.defaultConversionUnits[0].code
              : undefined;
          this.saveChanges();
        }, 0);
      }, 0);
    }
  }

  onMoreMenuItem(key: string) {
    if (key === MoreKeys.Delete) {
      if (this.unitRow.isNewUnit) {
        this.newRowDelete.emit(this.unitRow);
      } else {
        if (
          this.allUnitRows.some(
            (u) =>
              (u.targetUnitID === this.unitRow.unit.id ||
                u.unit.defaultConversionUnitCode === this.unitRow.unit.code) &&
              !u.unit.isDeleted &&
              u.unit.id !== this.unitRow.unit.id
          )
        ) {
          if (this.unitRow.showCantDeleteModal) {
            this.unitRow.showCantDeleteModal();
          }
        } else {
          this.unitRow.pendingDelete = true;
          this.deleteUnit();
        }
      }
      this.hasError.emit(false);
    }
  }

  deleteUnit() {
    this.unitsFacade.deleteUnit(this.unitRow.unit.id);
    /*
    this.unitService.delete(this.unitRow.unit.id).subscribe(
      result => {
        if (result) {
          this.unitRow.pendingDelete = false;
          this.unitRow.unit.isDeleted = true;
            this.showSnackbar(
              this.translation.translate('units.deleteSuccess'),
              SnackbarEntryMessageType.Success,
              SnackbarEntryActionType.Undo,
              this.unitRow.unit,
              arg => this.onUndoDelete(arg)
            );
          }
        },
      error => {
        if (error) {
          this.unitRow.pendingDelete = false;
          this.showSnackbar(
            "Delete Failed", // TODO: LOC //this.translation.translate('units.deleteSuccess'),
            SnackbarEntryMessageType.Error,
            SnackbarEntryActionType.None
          );
      }
      });
*/
  }

  onUndoDelete(unit: UnitVM) {
    if (unit) {
      unit.isDeleted = false;
    }
  }

  showSnackbar(
    message: string,
    messageType: SnackbarEntryMessageType,
    actionType: SnackbarEntryActionType,
    data?: any,
    action?: any
  ) {
    if (data && actionType !== SnackbarEntryActionType.None) {
      this._snackbarService.show('units', messageType, message, actionType, (data) => action(data), data);
    } else {
      this._snackbarService.show('units', messageType, message, actionType);
    }
  }

  loadLocalUnitSystems() {
    if (
      this.unitRow &&
      this.noneUnitSystemId &&
      this.unitRow.unitType &&
      this.unitTypes &&
      this.unitTypes.length > 0 &&
      this.localUnitSystems &&
      this.localUnitSystems.length > 0
    ) {
      const noneUnitTypes: string[] = [UnitTypeTypeName.Count, UnitTypeTypeName.Money, UnitTypeTypeName.Time];
      const unitType = this.unitRow.unitType;

      if (unitType) {
        const isNoneUnitType = noneUnitTypes.indexOf(unitType.typeName) > -1;
        this.localUnitSystems.forEach((item) => {
          item.visible = isNoneUnitType ? item.key === this.noneUnitSystemId : item.key !== this.noneUnitSystemId;
        });
      }
    }
  }

  private loadDefaultConversionUnits() {
    if (
      this.allUnitRows &&
      this.allUnitRows.length > 0 &&
      this.unitRow &&
      this.unitRow.unitSystem.id !== this.noneUnitSystemId
    ) {
      this.defaultConversionUnits = this.allUnitRows
        .filter(
          (au) =>
            !au.unit.isDeleted &&
            au.unit.id !== this.unitRow.unit.id &&
            au.unit.unitType.id === this.unitRow.unitType.id &&
            au.unitSystem.id !== this.unitRow.unitSystem.id
        )
        .map((u) => u.unit);
    } else {
      this.defaultConversionUnits = [];
    }
  }

  private loadDefaultTargetUnits() {
    if (this.allUnitRows && this.allUnitRows.length > 0 && this.unitRow) {
      this.targetUnits = this.allUnitRows
        .filter(
          (au) =>
            !au.unit.isDeleted &&
            au.unit.id !== this.unitRow.unit.id &&
            au.unit.unitType?.id == this.unitRow.unitType?.id
        )
        .map((u) => u.unit);

      if (this.unitRow.unit.dimensionLength > 1) {
        this.allUnitRows.forEach((unitRow) => {
          if (unitRow.unit.dimensionLength === 1 /*&& unitRow.unit.isBaseUnit*/) {
            let unitPower = new UnitVM();
            Object.assign(unitPower, unitRow.unit);
            unitPower.dimensionLength = this.unitRow.unit.dimensionLength;
            unitPower.code += '^' + unitPower.dimensionLength;
            unitPower.id += '_^' + unitPower.dimensionLength;
            this.targetUnits.push(unitPower);
          }
        });
      }
    }
  }

  onUnitRowFocus(event: FocusEvent, focusNeeded: boolean = false) {
    if (!this.isDisabled) {
      this.unitRow.isRowSelected = true;

      if (this.unitRowPageX && this.unitRowPageX && focusNeeded) {
        setTimeout(() => {
          // Commented out for MEPTW-1758
          /*const element = document.elementFromPoint(this.unitRowPageX, this.unitRowPageY) as HTMLElement;

          if (element) {
            element.click();
            element.focus();
          }*/

          this.unitRowPageX = undefined;
          this.unitRowPageY = undefined;
        }, 0);
      }
    } else {
      const unit = this.allUnitRows.find((unit) => unit.unitHasError);

      if (unit) {
        unit.setFocusOnErrorElement();
      }
    }
  }

  onUnitRowFocusOut(event: FocusEvent) {
    if (this.unitRow.isNewUnit && this.unitRow.isCreateSave) {
      this.unitRow.lastFocusElement = event.relatedTarget as HTMLElement;
    }

    if (!this.unitRow.unitHasError) {
      const isCurrentRowElement: boolean =
        event.relatedTarget != undefined &&
        this.unitRowContainer != undefined &&
        this.unitRowContainer.nativeElement != undefined &&
        this.unitRowContainer.nativeElement.contains(event.relatedTarget as HTMLElement);

      this.unitRow.isRowSelected = isCurrentRowElement;
    }
  }

  onUnitRowMouseDown(event: MouseEvent) {
    this.unitRowPageX = event.pageX;
    this.unitRowPageY = event.pageY;
  }

  get unitType(): UnitTypeVM {
    return this.unitRow?.unit?.unitType;
  }

  get unitSystemName(): string {
    if (this.unitRow?.unit?.unitSystem) {
      return this.unitRow?.unit?.unitSystem.localizedSystemName;
    }

    return '';
  }

  get isEditable(): boolean {
    return this.unitRow.isExpanded || this.unitRow.isRowSelected;
  }

  checkIsAssoicatedUnit() {
    if (this.unitRow && !this.unitRow.isNewUnit && this.allUnitRows && this.allUnitRows.length > 0) {
      this.unitRow.isAssociatedWithOtherUnit = this.allUnitRows.some((unitRow) => {
        const utf = new UnitOfMeasureToFrom();
        utf.fromDefinition(unitRow.unit.definition, undefined);
        return (
          !unitRow.unit.isDeleted &&
          (unitRow.defaultConversionUnitCode === this.unitRow.unit.code || utf.toCode === this.unitRow.unit.code)
        );
      });
    }
  }

  getDefinition(unit: EditingUnitRow): string {
    const utf = new UnitOfMeasureToFrom();
    utf.fromFactor = unit.sourceValueLogic.floatingPointValue;
    utf.toFactor = unit.targetValueLogic.floatingPointValue;

    const found = this.targetUnits.find((u) => u.id === unit.targetUnitID);
    utf.toCode = found ? found.code : '';

    return utf.toDefinition();
  }
}
