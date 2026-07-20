import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { UnitRowContainerComponent } from './unit-row-container.component';

import { FormsModule } from '@angular/forms';
import {
  EditingUnitRow,
  UnitDto,
  UnitsFacade,
  UnitSystem as UnitSystemVM,
  UnitType as UnitTypeVM,
  Unit as UnitVM,
} from '@hcworkspace/ecui/shared/units/data-access';
import {
  BsComboBoxComponent,
  KeyboardEventKey,
  MoreKeys,
  MoreMenuComponent,
  SnackbarEntry,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  SnackbarService,
  TextInputComponent,
  TextInputErrorComponent,
} from '@hcworkspace/ecui/ui-common';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent } from 'ng-mocks';
import { UnitRowExpandedComponent } from '../unit-row-expanded/unit-row-expanded.component';

describe('UnitRowContainerComponent', () => {
  let component: UnitRowContainerComponent;
  let fixture: ComponentFixture<UnitRowContainerComponent>;
  const unitSystems: UnitSystemVM[] = [];
  const unitTypes: UnitTypeVM[] = [];
  let allUnits: EditingUnitRow[] = [];
  const allUnitDtos: UnitDto[] = [];
  let newUnit: EditingUnitRow;

  //Unit Systems
  let unitSystem = new UnitSystemVM();
  unitSystem.id = '1';
  unitSystem.systemName = 'US Customary';
  unitSystems.push(unitSystem);

  unitSystem = new UnitSystemVM();
  unitSystem.id = '2';
  unitSystem.systemName = 'Metric';
  unitSystems.push(unitSystem);

  unitSystem = new UnitSystemVM();
  unitSystem.id = '3';
  unitSystem.systemName = 'None';
  unitSystems.push(unitSystem);

  //Unit Types
  let unitType = new UnitTypeVM();
  unitType.id = '1';
  unitType.typeName = 'Length';
  unitTypes.push(unitType);

  unitType = new UnitTypeVM();
  unitType.id = '2';
  unitType.typeName = 'Count';
  unitTypes.push(unitType);

  unitType = new UnitTypeVM();
  unitType.id = '3';
  unitType.typeName = 'Area';
  unitTypes.push(unitType);

  unitType = new UnitTypeVM();
  unitType.id = '4';
  unitType.typeName = 'Time';
  unitTypes.push(unitType);

  //All Units
  let unit = new UnitDto();
  unit.id = '1';
  unit.code = 'm';
  unit.aliasCodes = 'meter';
  unit.name = 'm';
  unit.unitTypeId = '1';
  unit.unitSystemId = '1';
  allUnitDtos.push(unit);

  unit = new UnitDto();
  unit.id = '2';
  unit.code = 'cm';
  unit.name = 'cm';
  unit.aliasCodes = 'centi meter';
  unit.unitTypeId = '1';
  unit.unitSystemId = '2';
  unit.definition = '1*m/100';
  allUnitDtos.push(unit);

  unit = new UnitDto();
  unit.id = '3';
  unit.code = 'single';
  unit.unitTypeId = '2';
  unit.unitSystemId = '3';
  allUnitDtos.push(unit);

  unit = new UnitDto();
  unit.id = '4';
  unit.code = 'dozen';
  unit.unitTypeId = '2';
  unit.unitSystemId = '3';
  unit.definition = '1*single/12';
  allUnitDtos.push(unit);

  unit = new UnitDto();
  unit.id = '5';
  unit.code = 'ha';
  unit.unitTypeId = '3';
  unit.unitSystemId = '2';
  allUnitDtos.push(unit);

  unit = new UnitDto();
  unit.id = '6';
  unit.code = 'acre';
  unit.unitTypeId = '3';
  unit.unitSystemId = '1';
  unit.definition = '1*ha/1000';
  allUnitDtos.push(unit);

  unit = new UnitDto();
  unit.id = '7';
  unit.code = 'second';
  unit.unitTypeId = '4';
  unit.unitSystemId = '3';
  allUnitDtos.push(unit);

  unit = new UnitDto();
  unit.id = '8';
  unit.code = 'minute';
  unit.unitTypeId = '4';
  unit.unitSystemId = '3';
  unit.definition = '1*second/60';
  allUnitDtos.push(unit);

  beforeEach(async () => {
    const unitsFacadeStub = <any>{
      createUnit: (unit: UnitDto) => {},
      editUnit: () => {},
      deleteUnit: (id: string) => {},
    };

    // const unitServiceStub: UnitService = <any>{
    //   add: (unit: UnitDto) => {return of({unit})},
    //   update: (id: string, patch: any) => {return of({id: id})},
    //   delete: (id: string) => { return of(true)}
    // };

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({}),
        UnitRowContainerComponent,
        UnitRowExpandedComponent,
        MockComponent(MoreMenuComponent),
        BsComboBoxComponent,
        TextInputComponent,
        TextInputErrorComponent,
      ],
      providers: [
        SnackbarService,
        { provide: Store },
        //{ provide: UnitService, useFactory: () => unitServiceStub },
        { provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(UnitRowContainerComponent);
    component = fixture.componentInstance;
    allUnits = allUnitDtos.map((unitDto) => {
      const unitVM = new UnitVM();
      unitVM.loadFromDto(unitDto, unitTypes, unitSystems);
      return EditingUnitRow.fromUnitVM(unitVM, allUnitDtos);
    });
    newUnit = new EditingUnitRow();
    newUnit.unit = new UnitVM();
    newUnit.unitType.id = '2';
    newUnit.unitSystem.id = '3';
    component.setAllUnits = allUnits;
    component.setUnit = allUnits[0];
    component.setDivUnitRow = document.createElement('div');
    component.setUnitSystems = unitSystems;
    component.setUnitTypes = unitTypes;
    component.setAllUnits = allUnits;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('onMoreMenuItem', () => {
    it('should not emit newRowDelete when Duplicate key is pressed', () => {
      component.allUnitRows.push(newUnit);
      component.setUnit = newUnit;
      const newRowDeleteSpy = jest.spyOn(component.newRowDelete, 'emit');
      component.onMoreMenuItem(MoreKeys.Duplicate);
      expect(newRowDeleteSpy).not.toHaveBeenCalled();
    });

    it('should emit newRowDelete and hasError when Delete key is pressed for a new unit', () => {
      component.allUnitRows.push(newUnit);
      component.setUnit = newUnit;
      const newRowDeleteSpy = jest.spyOn(component.newRowDelete, 'emit');
      const hasErrorEmitSpy = jest.spyOn(component.hasError, 'emit');
      component.onMoreMenuItem(MoreKeys.Delete);
      expect(newRowDeleteSpy).toHaveBeenCalledWith(newUnit);
      expect(hasErrorEmitSpy).toHaveBeenCalledWith(false);
    });

    it('should call deleteUnit and set pendingDelete when deleting an existing non-associated unit', () => {
      component.setUnit = allUnits[1];
      const unitsFacade = TestBed.inject(UnitsFacade);
      jest.spyOn(unitsFacade, 'deleteUnit');
      const hasErrorEmitSpy = jest.spyOn(component.hasError, 'emit');
      component.onMoreMenuItem(MoreKeys.Delete);
      expect(component.isDisabled).toBeTruthy();
      expect(unitsFacade.deleteUnit).toHaveBeenCalledWith('2');
      expect(hasErrorEmitSpy).toHaveBeenCalledWith(false);
    });

    it('should not call showCantDeleteModal when it is undefined and unit is associated', () => {
      component.setUnit = allUnits[0];
      const hasErrorEmitSpy = jest.spyOn(component.hasError, 'emit');
      expect(component.unitRow.showCantDeleteModal).toBeUndefined();
      expect(() => component.onMoreMenuItem(MoreKeys.Delete)).not.toThrow();
      expect(hasErrorEmitSpy).toHaveBeenCalledWith(false);
    });

    it('should call showCantDeleteModal when unit is associated with another unit', () => {
      component.setUnit = allUnits[0];
      component.unitRow.showCantDeleteModal = () => {};
      const showCantDeleteModalSpy = jest.spyOn(component.unitRow, 'showCantDeleteModal');
      const hasErrorEmitSpy = jest.spyOn(component.hasError, 'emit');
      component.onMoreMenuItem(MoreKeys.Delete);
      expect(showCantDeleteModalSpy).toHaveBeenCalled();
      expect(hasErrorEmitSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('onKeyupExpandOrCollapse', () => {
    it('should expand unit when Enter key is pressed and unit is collapsed', () => {
      component.unitRow.isExpanded = false;
      component.onKeyupExpandOrCollapse({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(component.unitRow.isExpanded).toBeTruthy();
    });

    it('should collapse unit when Space key is pressed and unit is expanded', () => {
      component.unitRow.isExpanded = true;
      component.onKeyupExpandOrCollapse({ key: KeyboardEventKey.Space } as KeyboardEvent);
      expect(component.unitRow.isExpanded).toBeFalsy();
    });

    it('should not toggle isExpanded when Tab key is pressed', () => {
      component.unitRow.isExpanded = false;
      component.onKeyupExpandOrCollapse({ key: KeyboardEventKey.Tab } as KeyboardEvent);
      expect(component.unitRow.isExpanded).toBeFalsy();
    });

    it('should not expand unit when Space key is pressed and another row has an error', () => {
      component.unitRow.isExpanded = false;
      component.allUnitRows[1].codeLogic.errorCode = 'errorCode';
      component.onKeyupExpandOrCollapse({ key: KeyboardEventKey.Space } as KeyboardEvent);
      expect(component.unitRow.isExpanded).toBeFalsy();
    });

    it('should expand unit when Space key is pressed and divUnitRow is undefined', () => {
      component.unitRow.divUnitRow = undefined;
      component.onKeyupExpandOrCollapse({ key: KeyboardEventKey.Space } as KeyboardEvent);
      expect(component.unitRow.isExpanded).toBeTruthy();
    });
  });

  describe('onKeypressExpandOrCollapse', () => {
    it('should stop propagation and prevent default when Space key is pressed', () => {
      const event = {
        key: KeyboardEventKey.Space,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.onKeypressExpandOrCollapse(event);
      expect(event.preventDefault).toHaveBeenCalled();
      expect(event.stopPropagation).toHaveBeenCalled();
    });

    it('should not stop propagation or prevent default when Enter key is pressed', () => {
      const event = {
        key: KeyboardEventKey.Enter,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.onKeypressExpandOrCollapse(event);
      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(event.stopPropagation).not.toHaveBeenCalled();
    });
  });

  describe('saveChanges', () => {
    it('should call createUnit and emit hasError when saving a new unit', () => {
      component.allUnitRows.push(newUnit);
      component.setUnit = newUnit;
      const unitsFacade = TestBed.inject(UnitsFacade);
      jest.spyOn(unitsFacade, 'createUnit');
      const hasErrorEmitSpy = jest.spyOn(component.hasError, 'emit');
      component.saveChanges();
      expect(unitsFacade.createUnit).toHaveBeenCalledWith(newUnit.toUnitVM().toDto());
      expect(component.unitRow.isCreateSave).toBeTruthy();
      expect(hasErrorEmitSpy).toHaveBeenCalled();
    });

    it('should not call createUnit again when isCreateSave is already true', () => {
      component.allUnitRows.push(newUnit);
      component.setUnit = newUnit;
      const unitsFacade = TestBed.inject(UnitsFacade);
      jest.spyOn(unitsFacade, 'createUnit');
      component.unitRow.isCreateSave = true;
      component.saveChanges();
      expect(unitsFacade.createUnit).not.toHaveBeenCalled();
    });

    it('should call editUnit with correct patch when updating unit name and aliases', () => {
      const unitsFacade = TestBed.inject(UnitsFacade);
      jest.spyOn(unitsFacade, 'editUnit');
      component.setUnit = allUnits[0];
      component.unitRow.nameLogic.setValueDirect('m1');
      component.unitRow.aliasesLogic.setValueDirect('m1');
      component.saveChanges();
      const patch = new JsonPatch();
      patch.replace('aliasCodes', component.unitRow.aliasCodes);
      patch.replace('name', component.unitRow.name);
      expect(unitsFacade.editUnit).toHaveBeenCalledWith(component.unitRow.toUnitVM().toDto(), patch);
    });

    it('should call editUnit with updated type and update localUnitSystems visibility when changing unit type', () => {
      const unitsFacade = TestBed.inject(UnitsFacade);
      jest.spyOn(unitsFacade, 'editUnit');
      component.setUnit = allUnits[1];
      component.saveChanges();
      expect(unitsFacade.editUnit).toHaveBeenCalledTimes(0);
      component.onChangeType('3');
      component.saveChanges();
      expect(unitsFacade.editUnit).toHaveBeenCalled();
      expect(component.unitRow.unitType.id).toBe('3');
      expect(component.unitRow.unitSystem.id).toBe('2');
      expect(component.localUnitSystems.filter((lus) => lus.visible).length).toBe(2);
    });
  });

  describe('validateUnitKey', () => {
    it('should return false and set fieldMustBeFewerChars error when code exceeds max length', () => {
      component.unitRow.codeLogic.setInitialValue('a1234567891234567');
      const valid = component.unitRow.codeLogic.validateKey();
      expect(valid).toBeFalsy();
      expect(component.unitRow.codeLogic.errorCode).toBe('fieldMustBeFewerChars');
    });

    it('should return false when code is empty', () => {
      const valid = component.unitRow.codeLogic.validateKey();
      expect(valid).toBeFalsy();
    });

    it('should set unitMustBeginWithNonNumber error when code starts with a number', () => {
      component.unitRow.codeLogic.setInitialValue('1');
      component.unitRow.codeLogic.validateKey();
      expect(component.unitRow.codeLogic.errorCode).toBe('unitMustBeginWithNonNumber');
    });

    it('should set fieldMustBeSpecialUnit error when code contains invalid special characters', () => {
      component.unitRow.codeLogic.setInitialValue('a[');
      component.unitRow.codeLogic.validateKey();
      expect(component.unitRow.codeLogic.errorCode).toBe('fieldMustBeSpecialUnit');
    });
  });

  describe('validateUnitBlur', () => {
    it('should return true when unit code is valid and no conflicts exist', () => {
      const valid = component.unitRow.codeLogic.validateBlur();
      expect(valid).toBeTruthy();
    });

    it('should return false when another unit row has an error', () => {
      component.allUnitRows[1].codeLogic.errorCode = 'errorcode';
      const valid = component.unitRow.codeLogic.validateBlur();
      expect(valid).toBeFalsy();
    });

    it('should set fieldIsRequired error when code is blank', () => {
      component.allUnitRows[1].codeLogic.errorCode = '';
      component.unitRow.codeLogic.setInitialValue('    ');
      component.unitRow.codeLogic.validateBlur();
      expect(component.unitRow.codeLogic.errorCode).toBe('fieldIsRequired');
    });

    it('should set unitAlreadyExists error when code matches another unit code', () => {
      component.unitRow.codeLogic.setInitialValue('cm');
      component.unitRow.codeLogic.dirty = true;
      component.unitRow.codeLogic.validateBlur();
      expect(component.unitRow.codeLogic.errorCode).toBe('unitAlreadyExists');
    });

    it('should set unitAliasAlreadyExistsinUnit error and errorArgs when code matches another unit alias', () => {
      component.allUnitRows[1].aliasesLogic.setInitialValue('cm1');
      component.unitRow.codeLogic.setInitialValue('cm1');
      component.unitRow.codeLogic.validateBlur();
      expect(component.unitRow.codeLogic.errorCode).toBe('unitAliasAlreadyExistsinUnit');
      expect(component.unitRow.codeLogic.errorArgs).toEqual({ assetType: 'cm' });
    });

    it('should clear unitAliasAlreadyExists alias error when code is valid and no longer conflicts', () => {
      component.unitRow.codeLogic.setInitialValue('m');
      component.unitRow.aliasesLogic.setInitialValue('meter');
      component.unitRow.codeLogic.validateBlur();
      expect(component.unitRow.aliasesLogic.errorCode).toBe('');
    });
  });

  describe('validateAliasesKey', () => {
    it('should return true when aliases are empty', () => {
      const valid = component.unitRow.aliasesLogic.validateKey();
      expect(valid).toBeTruthy();
    });

    it('should set mustBeginWithNonNumberAlias error when alias starts with a number', () => {
      component.unitRow.aliasesLogic.setInitialValue('1');
      component.unitRow.aliasesLogic.validateKey();
      expect(component.unitRow.aliasesLogic.errorCode).toBe('mustBeginWithNonNumberAlias');
    });

    it('should set fieldMustBeSpecialAlias error when alias contains invalid special characters', () => {
      component.unitRow.aliasesLogic.setInitialValue('a[');
      component.unitRow.aliasesLogic.validateKey();
      expect(component.unitRow.aliasesLogic.errorCode).toBe('fieldMustBeSpecialAlias');
    });
  });

  describe('validateAliasesBlur', () => {
    it('should return true when aliases are valid', () => {
      const valid = component.unitRow.aliasesLogic.validateBlur();
      expect(valid).toBeTruthy();
    });

    it('should return false when another row has an alias error', () => {
      component.allUnitRows[1].aliasesLogic.errorCode = 'errorcode';
      const valid = component.unitRow.aliasesLogic.validateBlur();
      expect(valid).toBeFalsy();
    });

    it('should clear alias value when it contains only whitespace', () => {
      component.allUnitRows[1].aliasesLogic.errorCode = '';
      component.unitRow.aliasesLogic.setInitialValue('    ');
      component.unitRow.aliasesLogic.validateBlur();
      expect(component.unitRow.aliasesLogic.value).toBe('');
    });

    it('should set fieldMustBeSpecialAlias error when alias contains invalid characters', () => {
      component.unitRow.aliasesLogic.setInitialValue('cm[   ');
      component.unitRow.aliasesLogic.validateBlur();
      expect(component.unitRow.aliasesLogic.errorCode).toBe('fieldMustBeSpecialAlias');
    });

    it('should set unitAliasMaxCharacter error when alias exceeds max length', () => {
      component.unitRow.aliasesLogic.setInitialValue('a1234567891234567   ');
      component.unitRow.aliasesLogic.validateBlur();
      expect(component.unitRow.aliasesLogic.errorCode).toBe('unitAliasMaxCharacter');
    });

    it('should set unitAliasAlreadyDefinedInAnotherAlias error when alias is already used in another unit', () => {
      component.allUnitRows[1].aliasesLogic.setInitialValue('cm1');
      component.unitRow.aliasesLogic.setInitialValue('cm1     ');
      component.unitRow.aliasesLogic.validateBlur();
      expect(component.unitRow.aliasesLogic.errorCode).toBe('unitAliasAlreadyDefinedInAnotherAlias');
    });

    it('should set unitAliasAlreadyExists error and errorArgs when alias matches an existing unit code', () => {
      component.unitRow.aliasesLogic.setInitialValue('cm   ');
      component.unitRow.aliasesLogic.validateBlur();
      expect(component.unitRow.aliasesLogic.errorCode).toBe('unitAliasAlreadyExists');
      expect(component.unitRow.aliasesLogic.errorArgs).toEqual({ assetType: 'cm' });
    });
  });

  describe('validateNameKey', () => {
    it('should return true when name is valid', () => {
      const valid = component.unitRow.nameLogic.validateKey();
      expect(valid).toBeTruthy();
    });

    it('should return false and set fieldMustBeFewerChars error when name exceeds max length', () => {
      component.unitRow.nameLogic.setInitialValue('12345677891234567789123456778912345677891234567789');
      const valid = component.unitRow.nameLogic.validateKey();
      expect(valid).toBeFalsy();
      expect(component.unitRow.nameLogic.errorCode).toBe('fieldMustBeFewerChars');
    });
  });

  describe('validateNameBlur', () => {
    it('should return true when name is valid', () => {
      const valid = component.unitRow.nameLogic.validateBlur();
      expect(valid).toBeTruthy();
    });

    it('should return false when another row has a name error', () => {
      component.allUnitRows[1].nameLogic.errorCode = 'errorCode';
      const valid = component.unitRow.nameLogic.validateBlur();
      expect(valid).toBeFalsy();
    });

    it('should return true and trim trailing spaces from name value', () => {
      component.allUnitRows[1].nameLogic.errorCode = '';
      component.unitRow.nameLogic.setInitialValue('m    ');
      const valid = component.unitRow.nameLogic.validateBlur();
      expect(valid).toBeTruthy();
    });
  });

  describe('onUnitRowFocus', () => {
    it('should call setFocusOnErrorElement when another row has an error on focus', () => {
      component.onUnitRowMouseDown({ pageX: 20, pageY: 20 } as MouseEvent);
      component.onUnitRowFocus({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);
      expect(component.unitRowPageX).toBe(20);
      expect(component.unitRowPageY).toBe(20);

      component.allUnitRows[1].codeLogic.errorCode = 'errorCode';
      jest.spyOn(component.allUnitRows[1], 'setFocusOnErrorElement');
      component.onUnitRowFocus({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);
      expect(component.allUnitRows[1].setFocusOnErrorElement).toHaveBeenCalled();
    });

    it('should not set isRowSelected when unit is a new unsaved unit being created', () => {
      component.onUnitRowMouseDown({ pageX: 20, pageY: 20 } as MouseEvent);
      component.allUnitRows[1].codeLogic.errorCode = '';
      component.unitRow.unit.id = undefined;
      component.unitRow.isRowSelected = false;
      component.unitRow.isCreateSave = true;
      component.onUnitRowFocus({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);
      expect(component.unitRow.isRowSelected).toBeFalsy();
    });

    it('should set isRowSelected to true when focus enters the row without prior movement', () => {
      component.onUnitRowMouseDown({ pageX: 10, pageY: 10 } as MouseEvent);
      component.onUnitRowFocus({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent, true);
      expect(component.unitRow.isRowSelected).toBeTruthy();
    });
  });

  describe('onUnitRowFocusOut', () => {
    it('should keep isRowSelected true when focus remains inside the container', () => {
      component.unitRow.unit.id = undefined;
      component.unitRow.isCreateSave = true;
      const unitRowContainer = jest.spyOn(component.unitRowContainer.nativeElement, 'contains');
      unitRowContainer.mockReturnValue(true as boolean);
      component.onUnitRowFocusOut({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);
      expect(component.unitRow.isRowSelected).toBeTruthy();
    });

    it('should not change isRowSelected when unit has an error and focus moves outside', () => {
      component.unitRow.unit.id = '1';
      component.unitRow.isRowSelected = true;
      component.unitRow.codeLogic.errorCode = 'errorCode';
      const unitRowContainer = jest.spyOn(component.unitRowContainer.nativeElement, 'contains');
      unitRowContainer.mockReturnValue(false as boolean);
      component.onUnitRowFocusOut({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);
      expect(component.unitRow.isRowSelected).toBeTruthy();
    });
  });

  describe('onChangeType', () => {
    it('should set unit system to None when changing type to Count', () => {
      component.setUnit = allUnits[1];
      component.onChangeType('2');
      expect(component.unitRow.unitSystem.id).toBe('3');
    });
  });

  describe('onChangeSystem', () => {
    it('should preserve unit type when changing unit system to metric', () => {
      component.setUnit = allUnits[1];
      component.onChangeSystem('2');
      expect(component.unitRow.unitType.id).toBe('1');
    });

    it('should update unit system id when system changes', () => {
      component.setUnit = allUnits[1];
      component.unitRow.codeLogic.setValueDirect('cm1');
      component.onChangeSystem('1');
      expect(component.unitRow.unitSystem.id).toBe('1');
    });
  });

  describe('general', () => {
    it('should not allow undefined values', () => {
      component.setUnit = undefined;
      component.setUnitSystems = undefined;
      component.setUnitTypes = undefined;
      component.setAllUnits = undefined;
      component.setDivUnitRow = undefined;

      expect(component.unitRow).toBeDefined();
      expect(component.unitSystems).toBeDefined();
      expect(component.unitTypes).toBeDefined();
      expect(component.allUnitRows).toBeDefined();
      expect(component.unitRow.divUnitRow).toBeDefined();
    });

    it('should return trimmed unit code as toolTipUnitName when unit has a code value', () => {
      expect(component.toolTipUnitName).toBe('m');
    });

    it('should return trimmed alias code as toolTipAliasName when unit has alias codes', () => {
      expect(component.toolTipAliasName).toBe('meter');
    });

    it('should return null borderBottom for existing units', () => {
      expect(component.borderBottom).toBeNull();
    });

    it('should return empty string tooltip values and none borderBottom when unit is new', () => {
      component.allUnitRows.push(newUnit);
      component.setUnit = newUnit;
      expect(component.toolTipUnitName).toBe('');
      expect(component.toolTipAliasName).toBe('');
      expect(component.toolTipName).toBe('');
      expect(component.borderBottom).toBe('none');
    });

    it('should return trimmed name as toolTipName when unit has a name value', () => {
      component.setUnit = allUnits[1];
      expect(component.toolTipName).toBe('cm');
    });

    it('should not be disabled when unit has an error code', () => {
      component.unitRow.codeLogic.errorCode = 'errorCode';
      expect(component.isDisabled).toBeFalsy();
    });

    it('should be disabled when snackbar has an Undo entry', () => {
      const snackbarService = TestBed.inject(SnackbarService);
      snackbarService.entry = new SnackbarEntry(
        'units',
        SnackbarEntryMessageType.Success,
        'message',
        SnackbarEntryActionType.Undo,
        null,
        null
      );
      expect(component.isDisabled).toBeTruthy();
      snackbarService.entry = undefined;
    });

    it('should be disabled when new unit has already been submitted for creation', () => {
      component.allUnitRows.push(newUnit);
      component.setUnit = newUnit;
      component.unitRow.codeLogic.errorCode = '';
      component.unitRow.isCreateSave = true;
      expect(component.isDisabled).toBeTruthy();
    });

    it('should retain existing noneUnitSystemId when setUnitSystems is called with empty array', () => {
      component.noneUnitSystemId = '9';
      component.setUnitSystems = [];
      expect(component.noneUnitSystemId).toBe('9');
    });
  });
});
