import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { UnitRowContainerComponent } from './unit-row-container.component';

import { FormsModule } from '@angular/forms';
import { EditingUnitRow, UnitDto, UnitsFacade, UnitSystem as UnitSystemVM, UnitType as UnitTypeVM, Unit as UnitVM } from '@hcworkspace/ecui/shared/units/data-access';
import { BsComboBoxComponent, KeyboardEventKey, MoreKeys, MoreMenuComponent, SnackbarEntry, SnackbarEntryActionType, SnackbarEntryMessageType, SnackbarService, TextInputComponent, TextInputErrorComponent } from '@hcworkspace/ecui/ui-common';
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
  unitType.typeName = 'Length'
  unitTypes.push(unitType);

  unitType = new UnitTypeVM();
  unitType.id = '2';
  unitType.typeName = 'Count'
  unitTypes.push(unitType);

  unitType = new UnitTypeVM();
  unitType.id = '3';
  unitType.typeName = 'Area'
  unitTypes.push(unitType);

  unitType = new UnitTypeVM();
  unitType.id = '4';
  unitType.typeName = 'Time'
  unitTypes.push(unitType);

  //All Units
  let unit = new UnitDto();
  unit.id = '1';
  unit.code = 'm';
  unit.aliasCodes = 'meter';
  unit.name = 'm'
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

  beforeEach(async() => {
    const unitsFacadeStub = <any>{
      createUnit: (unit: UnitDto) => { },
      editUnit: () => { },
      deleteUnit: (id: string) => { }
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
          }
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({}),
        UnitRowContainerComponent, UnitRowExpandedComponent, MockComponent(MoreMenuComponent), BsComboBoxComponent, TextInputComponent, TextInputErrorComponent
      ],
      providers: [
        SnackbarService, { provide: Store },
        //{ provide: UnitService, useFactory: () => unitServiceStub },        
        { provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UnitRowContainerComponent);
    component = fixture.componentInstance;
    allUnits = allUnitDtos.map(unitDto => {
      const unitVM = new UnitVM();
      unitVM.loadFromDto(unitDto, unitTypes, unitSystems);
      return EditingUnitRow.fromUnitVM(unitVM, allUnitDtos);
    })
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
      it('should create', () => { // COVERAGE_ONLY
        expect(component).toBeTruthy();
      });
  });

  describe('onMoreMenuItem', () => {
      it('should perform delete with associate unit check', () => {
        //new unit delete
        component.allUnitRows.push(newUnit);
        component.setUnit = newUnit;
        jest.spyOn(component.newRowDelete, 'emit');
        const hasErrorEmitSpy = jest.spyOn(component.hasError,"emit");
        component.onMoreMenuItem(MoreKeys.Duplicate);
        expect(component.newRowDelete.emit).not.toHaveBeenCalled();
        component.onMoreMenuItem(MoreKeys.Delete);
        expect(component.newRowDelete.emit).toHaveBeenCalled();
        expect(hasErrorEmitSpy).toHaveBeenCalled();

        //existing unit delete
        component.setUnit = allUnits[1];
        const unitsFacade = TestBed.inject(UnitsFacade);
        jest.spyOn(unitsFacade, 'deleteUnit');
        component.onMoreMenuItem(MoreKeys.Delete);
        expect(component.isDisabled).toBeTruthy();
        expect(unitsFacade.deleteUnit).toHaveBeenCalledWith('2');
        expect(hasErrorEmitSpy).toHaveBeenCalled();

        //exiting unit not to delete check
        component.setUnit = allUnits[0];
        component.onMoreMenuItem(MoreKeys.Delete);
        expect(component.unitRow.showCantDeleteModal).toBeUndefined();
        expect(hasErrorEmitSpy).toHaveBeenCalled();

        component.unitRow.showCantDeleteModal = () => { };
        jest.spyOn(component.unitRow, 'showCantDeleteModal')
        component.onMoreMenuItem(MoreKeys.Delete);
        expect(component.unitRow.showCantDeleteModal).toHaveBeenCalled();
        expect(hasErrorEmitSpy).toHaveBeenCalled();
      })
  });

  describe('onKeyupExpandOrCollapse', () => {
      it('should check onkeyup expand or collapse 1', () => {
        component.unitRow.isExpanded = false;
        component.onKeyupExpandOrCollapse({ key: KeyboardEventKey.Enter } as KeyboardEvent);
        expect(component.unitRow.isExpanded).toBeTruthy();
        component.onKeyupExpandOrCollapse({ key: KeyboardEventKey.Space } as KeyboardEvent);
        expect(component.unitRow.isExpanded).toBeFalsy();
        component.onKeyupExpandOrCollapse({ key: KeyboardEventKey.Tab } as KeyboardEvent);
        expect(component.unitRow.isExpanded).toBeFalsy();
        component.allUnitRows[1].codeLogic.errorCode = 'errorCode';
        component.onKeyupExpandOrCollapse({ key: KeyboardEventKey.Space } as KeyboardEvent);
        expect(component.unitRow.isExpanded).toBeFalsy();
      });

      it('should check onkeyup expand or collapse 2', () => {
        component.unitRow.divUnitRow = undefined;
        component.onKeyupExpandOrCollapse({ key: KeyboardEventKey.Space } as KeyboardEvent);
        expect(component.unitRow.isExpanded).toBeTruthy();
      });
  });

  describe('onKeypressExpandOrCollapse', () => {
      it('should check onkeypress expand or collapse', () => {
        let event = { key: KeyboardEventKey.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
        jest.spyOn(event, 'preventDefault');
        jest.spyOn(event, 'stopPropagation');
        component.onKeypressExpandOrCollapse(event);
        expect(event.preventDefault).toHaveBeenCalled();
        expect(event.stopPropagation).toHaveBeenCalled();
        event = { key: KeyboardEventKey.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
        jest.spyOn(event, 'preventDefault');
        jest.spyOn(event, 'stopPropagation');
        component.onKeypressExpandOrCollapse(event);
        expect(event.preventDefault).not.toHaveBeenCalled();
        expect(event.stopPropagation).not.toHaveBeenCalled();
      });
  });

  describe('saveChanges', () => {
      it('should check save changes - new unit 1', () => {
        component.allUnitRows.push(newUnit);
        component.setUnit = newUnit;
        const unitsFacade = TestBed.inject(UnitsFacade);
        jest.spyOn(unitsFacade, 'createUnit');
        const hasErrorEmitSpy = jest.spyOn(component.hasError,"emit");
        component.saveChanges();
        expect(hasErrorEmitSpy).toHaveBeenCalled();

        expect(unitsFacade.createUnit).toHaveBeenCalledWith(newUnit.toUnitVM().toDto());
        expect(component.unitRow.isCreateSave).toBeTruthy();
        //Try to save new record again(isCreateSave will be true now)
        component.saveChanges();
        expect(hasErrorEmitSpy).toHaveBeenCalled();
      });

      it('should check save changes - new unit 2', () => {
        component.allUnitRows.push(newUnit);
        component.setUnit = newUnit;
        const unitsFacade = TestBed.inject(UnitsFacade);
        jest.spyOn(unitsFacade, 'createUnit');
        component.unitRow.isCreateSave = true;
        component.saveChanges();
        expect(unitsFacade.createUnit).not.toHaveBeenCalled()
      });

      it('should check save changes - update unit 1', () => {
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

      it('should check save changes - update unit 2', () => {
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
        expect(component.localUnitSystems.filter(lus => lus.visible).length).toBe(2);
      });

  });

  describe('validateUnitKey', () => {
      it('should validate unit key', () => {
        let valid = component.unitRow.codeLogic.validateKey();
        expect(valid).toBeFalsy();

        component.unitRow.codeLogic.setInitialValue('a1234567891234567');
        valid = component.unitRow.codeLogic.validateKey();
        expect(valid).toBeFalsy();
        expect(component.unitRow.codeLogic.errorCode).toBe('fieldMustBeFewerChars');

        component.unitRow.codeLogic.setInitialValue('1');
        component.unitRow.codeLogic.validateKey();
        expect(component.unitRow.codeLogic.errorCode).toBe('unitMustBeginWithNonNumber');

        component.unitRow.codeLogic.setInitialValue('a[');
        component.unitRow.codeLogic.validateKey();
        expect(component.unitRow.codeLogic.errorCode).toBe('fieldMustBeSpecialUnit');
      });
  });

  describe('validateUnitBlur', () => {
      it('should validate unit blur', () => {
        let valid = component.unitRow.codeLogic.validateBlur();
        expect(valid).toBeTruthy();

        component.allUnitRows[1].codeLogic.errorCode = 'errorcode';
        valid = component.unitRow.codeLogic.validateBlur();
        expect(valid).toBeFalsy();

        component.allUnitRows[1].codeLogic.errorCode = '';
        component.unitRow.codeLogic.setInitialValue('    ');
        component.unitRow.codeLogic.validateBlur();
        expect(component.unitRow.codeLogic.errorCode).toBe('fieldIsRequired');

        component.unitRow.codeLogic.setInitialValue('cm');
        component.unitRow.codeLogic.dirty = true;
        component.unitRow.codeLogic.validateBlur();
        expect(component.unitRow.codeLogic.errorCode).toBe('unitAlreadyExists');

        component.allUnitRows[1].aliasesLogic.setInitialValue('cm1');
        component.unitRow.codeLogic.setInitialValue('cm1');
        component.unitRow.codeLogic.validateBlur();
        expect(component.unitRow.codeLogic.errorCode).toBe('unitAliasAlreadyExistsinUnit');
        expect(component.unitRow.codeLogic.errorArgs).toEqual({ assetType: 'cm' });

        // actually, this is allowed now
        // component.unitRow.codeLogic.setInitialValue('m');
        // component.unitRow.aliasesLogic.setInitialValue('m');
        // component.unitRow.codeLogic.validateBlur();
        // expect(component.unitRow.aliasesLogic.errorCode).toBe('unitAliasAlreadyExists');

        component.unitRow.codeLogic.setInitialValue('m');
        component.unitRow.aliasesLogic.setInitialValue('meter');
        component.unitRow.codeLogic.validateBlur();
        expect(component.unitRow.aliasesLogic.errorCode).toBe('');
      });
  });

  describe('validateAliasesKey', () => {
      it('should validate aliases key', () => {
        const valid = component.unitRow.aliasesLogic.validateKey();
        expect(valid).toBeTruthy();

        component.unitRow.aliasesLogic.setInitialValue('1');
        component.unitRow.aliasesLogic.validateKey();
        expect(component.unitRow.aliasesLogic.errorCode).toBe('mustBeginWithNonNumberAlias');

        component.unitRow.aliasesLogic.setInitialValue('a[');
        component.unitRow.aliasesLogic.validateKey();
        expect(component.unitRow.aliasesLogic.errorCode).toBe('fieldMustBeSpecialAlias');
      });
  });

  describe('validateAliasesBlur', () => {
      it('should validate aliases blur', () => {
        let valid = component.unitRow.aliasesLogic.validateBlur();
        expect(valid).toBeTruthy();

        component.allUnitRows[1].aliasesLogic.errorCode = 'errorcode';
        valid = component.unitRow.aliasesLogic.validateBlur();
        expect(valid).toBeFalsy();

        component.allUnitRows[1].aliasesLogic.errorCode = '';
        component.unitRow.aliasesLogic.setInitialValue('    ');
        component.unitRow.aliasesLogic.validateBlur();
        expect(component.unitRow.aliasesLogic.value).toBe('');

        component.unitRow.aliasesLogic.validateBlur();
        expect(component.unitRow.aliasesLogic.value).toBe('');

        component.unitRow.aliasesLogic.setInitialValue('cm[   ');
        component.unitRow.aliasesLogic.validateBlur();
        expect(component.unitRow.aliasesLogic.errorCode).toBe('fieldMustBeSpecialAlias');

        component.unitRow.aliasesLogic.setInitialValue('a1234567891234567   ');
        component.unitRow.aliasesLogic.validateBlur();
        expect(component.unitRow.aliasesLogic.errorCode).toBe('unitAliasMaxCharacter');

        component.allUnitRows[1].aliasesLogic.setInitialValue('cm1');
        component.unitRow.aliasesLogic.setInitialValue('cm1     ');
        component.unitRow.aliasesLogic.validateBlur();
        expect(component.unitRow.aliasesLogic.errorCode).toBe('unitAliasAlreadyDefinedInAnotherAlias');

        component.unitRow.aliasesLogic.setInitialValue('cm   ');
        component.unitRow.aliasesLogic.validateBlur();
        expect(component.unitRow.aliasesLogic.errorCode).toBe('unitAliasAlreadyExists');
        expect(component.unitRow.aliasesLogic.errorArgs).toEqual({ assetType: 'cm' });
      });
  });

  describe('validateNameKey', () => {
      it('should validate name key', () => {
        let valid = component.unitRow.nameLogic.validateKey();
        expect(valid).toBeTruthy();

        component.unitRow.nameLogic.setInitialValue('12345677891234567789123456778912345677891234567789');
        valid = component.unitRow.nameLogic.validateKey();
        expect(valid).toBeFalsy();
        expect(component.unitRow.nameLogic.errorCode).toBe('fieldMustBeFewerChars');
      });
  });

  describe('validateNameBlur', () => {
      it('should validate name blur', () => {
        let valid = component.unitRow.nameLogic.validateBlur();
        expect(valid).toBeTruthy();

        component.allUnitRows[1].nameLogic.errorCode = 'errorCode';
        valid = component.unitRow.nameLogic.validateBlur();
        expect(valid).toBeFalsy();

        component.allUnitRows[1].nameLogic.errorCode = '';
        component.unitRow.nameLogic.setInitialValue('m    ');
        valid = component.unitRow.nameLogic.validateBlur();
        expect(valid).toBeTruthy();
      });
  });

  describe('onUnitRowFocus', () => {
      it('should check row focus 1', () => {
        component.onUnitRowMouseDown({ pageX: 20, pageY: 20 } as MouseEvent);
        component.onUnitRowFocus({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);
        expect(component.unitRowPageX).toBe(20);
        expect(component.unitRowPageY).toBe(20);

        component.allUnitRows[1].codeLogic.errorCode = 'errorCode';
        jest.spyOn(component.allUnitRows[1], 'setFocusOnErrorElement');
        component.onUnitRowFocus({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);
        expect(component.allUnitRows[1].setFocusOnErrorElement).toHaveBeenCalled();

        component.allUnitRows[1].codeLogic.errorCode = '';
        component.unitRow.unit.id = undefined;
        component.unitRow.isRowSelected = false;
        component.unitRow.isCreateSave = true;
        component.onUnitRowFocus({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);
        expect(component.unitRow.isRowSelected).toBeFalsy();
      });

      it('should check row focus 2', () => {
        component.onUnitRowMouseDown({ pageX: 10, pageY: 10 } as MouseEvent);
        component.onUnitRowFocus({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent, true);
        expect(component.unitRow.isRowSelected).toBeTruthy();
      })
  });

  describe('onUnitRowFocusOut', () => {
      it('should check row focusout', () => {
        component.unitRow.unit.id = undefined;
        component.unitRow.isCreateSave = true;
        const unitRowContainer = jest.spyOn(component.unitRowContainer.nativeElement, 'contains');
        unitRowContainer.mockReturnValue(true as boolean);
        component.onUnitRowFocusOut({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);
        expect(component.unitRow.isRowSelected).toBeTruthy();

        component.unitRow.unit.id = '1';
        component.unitRow.codeLogic.errorCode = 'errorCode';
        unitRowContainer.mockReturnValue(false as boolean);
        component.onUnitRowFocusOut({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);
        expect(component.unitRow.isRowSelected).toBeTruthy();
      });
  });

  describe('onChangeType', () => {
      it('should check changing unit type to length', () => {
        component.setUnit = allUnits[1];
        component.onChangeType('2');
        expect(component.unitRow.unitSystem.id).toBe('3');
      })
  });

  describe('onChangeSystem', () => {
      it('should check changing unit system to metric', () => {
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
      })

      it('should check possible value of component property', () => {
        expect(component.toolTipUnitName).toBe('m');
        expect(component.toolTipAliasName).toBe('meter');
        expect(component.borderBottom).toBeNull();
        component.setUnit = allUnits[1];
        expect(component.toolTipName).toBe('cm');
        component.allUnitRows.push(newUnit);
        component.setUnit = newUnit;
        expect(component.toolTipUnitName).toBe('');
        expect(component.toolTipAliasName).toBe('');
        expect(component.toolTipName).toBe('');
        expect(component.borderBottom).toBe('none');

        //Wrong Unit Type Id and Unit System Id
        component.unitRow.unitType.id = '10';
        component.unitRow.unitSystem.id = '10';
        component.unitRow.unit.unitType.id = '10'
        component.unitRow.unit.unitSystem.id = '10'
        component.setUnit = component.unitRow;

        //IsDisable with error
        component.unitRow.codeLogic.errorCode = 'errorCode'
        expect(component.isDisabled).toBeFalsy();

        //IsDisable with snackbar
        const snackbarService = TestBed.inject(SnackbarService);
        snackbarService.entry = new SnackbarEntry('units', SnackbarEntryMessageType.Success, 'message', SnackbarEntryActionType.Undo, null, null);
        expect(component.isDisabled).toBeTruthy();
        snackbarService.entry = undefined;

        //IsDisable check
        component.unitRow.codeLogic.errorCode = ''
        component.unitRow.isCreateSave = true;
        expect(component.isDisabled).toBeTruthy();

        //check noneUnitSystemId is undefined
        component.noneUnitSystemId = '9';
        component.setUnitSystems = [];
        expect(component.noneUnitSystemId).toBeDefined();
        expect(component.noneUnitSystemId).toBe('9');
      })
  });
});
