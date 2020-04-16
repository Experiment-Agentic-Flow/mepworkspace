import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UnitRowContainerComponent } from './unit-row-container.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { HttpClientModule } from '@angular/common/http';
import { TwineCommonModule } from '../../../common/twine-common.module';

import { StoreModule, Store } from '@ngrx/store';
import { FormsModule } from '@angular/forms';
import { UnitRowExpandedComponent } from '../unit-row-expanded/unit-row-expanded.component';
import { UnitsFacade } from '@hcworkspace/twine-persist';
import { SnackbarService } from '../../../common/snackbar/SnackbarService';
import { EditingUnitRow, UnitVM } from 'apps/twineui/src/app/viewModel/unit';
import { UnitTypeVM } from 'apps/twineui/src/app/viewModel/unittype';
import { UnitSystemVM } from 'apps/twineui/src/app/viewModel/unitsystem';
import { Key } from '@grapecity/wijmo';
import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { SnackbarEntry, SnackbarEntryMessageType, SnackbarEntryActionType } from '../../../common/snackbar/SnackbarEntry';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('UnitsRowContainerComponent', () => {
  let component: UnitRowContainerComponent;
  let fixture: ComponentFixture<UnitRowContainerComponent>;
  let unitSystems: UnitSystemVM[] = [];
  let unitTypes: UnitTypeVM[] = [];
  let allUnits: EditingUnitRow[] = [];
  let allUnitDtos: UnitDto[] = [];
  let newUnit: EditingUnitRow;

  //Unit Systems
  let unitSystem = new UnitSystemVM();
  unitSystem.id = '1';
  unitSystem.systemName = 'US Customery';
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
  unit.unit = 'm';
  unit.abbreviations = 'meter';
  unit.name = 'm'
  unit.unitTypeId = '1';
  unit.unitSystemId = '1';
  allUnitDtos.push(unit);

  unit = new UnitDto();
  unit.id = '2';
  unit.unit = 'cm';
  unit.name = 'cm';
  unit.abbreviations = 'centi meter';
  unit.unitTypeId = '1';
  unit.unitSystemId = '2';
  unit.definition = '1*m/100';
  allUnitDtos.push(unit);

  unit = new UnitDto();
  unit.id = '3';
  unit.unit = 'single';
  unit.unitTypeId = '2';
  unit.unitSystemId = '3';
  allUnitDtos.push(unit);

  unit = new UnitDto();
  unit.id = '4';
  unit.unit = 'dozen';
  unit.unitTypeId = '2';
  unit.unitSystemId = '3';
  unit.definition = '1*single/12';
  allUnitDtos.push(unit);

  unit = new UnitDto();
  unit.id = '5';
  unit.unit = 'ha';
  unit.unitTypeId = '3';
  unit.unitSystemId = '2';
  allUnitDtos.push(unit);

  unit = new UnitDto();
  unit.id = '6';
  unit.unit = 'acre';
  unit.unitTypeId = '3';
  unit.unitSystemId = '1';
  unit.definition = '1*ha/1000';
  allUnitDtos.push(unit);

  unit = new UnitDto();
  unit.id = '7';
  unit.unit = 'second';
  unit.unitTypeId = '4';
  unit.unitSystemId = '3';
  allUnitDtos.push(unit);

  unit = new UnitDto();
  unit.id = '8';
  unit.unit = 'minute';
  unit.unitTypeId = '4';
  unit.unitSystemId = '3';
  unit.definition = '1*second/60';
  allUnitDtos.push(unit);

  beforeEach(async(() => {
    const unitsFacadeStub = <any>{
      createUnit: (unit: UnitDto) => { },
      editUnit: () => { },
      deleteUnit: (id: string) => { }
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TwineCommonModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({})
      ],
      declarations: [UnitRowContainerComponent, UnitRowExpandedComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        SnackbarService, { provide: Store },
        { provide: UnitsFacade, useFactory: () => unitsFacadeStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UnitRowContainerComponent);
    component = fixture.componentInstance;
    allUnits = allUnitDtos.map(unitDto => {
      let unitVM = new UnitVM();
      unitVM.loadFromDto(unitDto);
      return EditingUnitRow.fromUnitVM(unitVM, allUnitDtos);
    })
    newUnit = new EditingUnitRow();
    newUnit.unit = new UnitVM();
    newUnit.unitTypeId = '2';
    newUnit.unitSystemId = '3';
    component.setAllUnits = allUnits;
    component.setUnit = allUnits[0];
    component.setDivUnitRow = document.createElement('div');
    component.setUnitSystems = unitSystems;
    component.setUnitTypes = unitTypes;
    component.setAllUnits = allUnits;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not allow undefined values', () => {
    component.setUnit = undefined;
    component.setUnitSystems = undefined;
    component.setUnitTypes = undefined;
    component.setAllUnits = undefined;
    component.setDivUnitRow = undefined;

    expect(component.unit).toBeDefined();
    expect(component.unitSystems).toBeDefined();
    expect(component.unitTypes).toBeDefined();
    expect(component.allUnits).toBeDefined();
    expect(component.unit.divUnitRow).toBeDefined();
  })

  it('should check possible value of component property', () => {
    expect(component.toolTipUnitName).toBe('m');
    expect(component.toolTipAliasName).toBe('meter');
    expect(component.borderBottom).toBeNull();
    component.setUnit = allUnits[1];
    expect(component.toolTipName).toBe('cm');
    component.allUnits.push(newUnit);
    component.setUnit = newUnit;
    expect(component.toolTipUnitName).toBe('');
    expect(component.toolTipAliasName).toBe('');
    expect(component.toolTipName).toBe('');
    expect(component.borderBottom).toBe('none');
    expect(component.unitType).toBeUndefined();
    expect(component.unitSystemName).toBe('');

    //Wrong Unit Type Id and Unit System Id
    component.unit.unitTypeId = '10';
    component.unit.unitSystemId = '10';
    component.unit.unit.unitTypeId = '10'
    component.unit.unit.unitSystemId = '10'
    component.setUnit = component.unit;
    expect(component.unitType).toBeUndefined();
    expect(component.unitSystemName).toBe('');

    //IsDisable with error
    component.unit.unitLogic.errorCode = 'errorCode'
    expect(component.isDisabled).toBeFalsy();

    //IsDisable with snackbar
    let snackbarService = TestBed.get(SnackbarService);
    snackbarService.entry = new SnackbarEntry('units', SnackbarEntryMessageType.Success, 'message', SnackbarEntryActionType.Undo, null, null);
    expect(component.isDisabled).toBeTruthy();
    snackbarService.entry = undefined;

    //IsDisable check
    component.unit.unitLogic.errorCode = ''
    component.unit.isCreateSave = true;
    expect(component.isDisabled).toBeTruthy();

    //check noneUnitSystemId is undefined
    component.noneUnitSystemId = '9';
    component.setUnitSystems = [];
    expect(component.noneUnitSystemId).toBeDefined();
    expect(component.noneUnitSystemId).toBe('9');
  })

  it('should perform delete with associate unit check', () => {
    //new unit delete
    component.allUnits.push(newUnit);
    component.setUnit = newUnit;
    spyOn(component.onNewRowDelete, 'emit');
    component.onMoreMenuItem(MoreKeys.Duplicate);
    expect(component.onNewRowDelete.emit).not.toHaveBeenCalled();
    component.onMoreMenuItem(MoreKeys.Delete);
    expect(component.onNewRowDelete.emit).toHaveBeenCalled();

    //existing unit delete
    component.setUnit = allUnits[1];
    let unitsFacade = TestBed.get(UnitsFacade);
    spyOn(unitsFacade, 'deleteUnit');
    component.onMoreMenuItem(MoreKeys.Delete);
    expect(component.isDisabled).toBeTruthy();
    expect(unitsFacade.deleteUnit).toHaveBeenCalledWith('2');

    //exiting unit not to delete check
    component.setUnit = allUnits[0];
    component.onMoreMenuItem(MoreKeys.Delete);
    expect(component.unit.showCantDeleteModal).toBeUndefined();

    component.unit.showCantDeleteModal = () => { };
    spyOn(component.unit, 'showCantDeleteModal')
    component.onMoreMenuItem(MoreKeys.Delete);
    expect(component.unit.showCantDeleteModal).toHaveBeenCalled();
  })

  it('should check onkeyup expand or collapse 1', () => {
    spyOn(component.unit.divUnitRow, 'scrollIntoView');
    component.unit.isExpanded = false;
    component.onKeyupExpandOrCollapse({ keyCode: Key.Enter } as KeyboardEvent);
    expect(component.unit.isExpanded).toBeTruthy();
    component.onKeyupExpandOrCollapse({ keyCode: Key.Space } as KeyboardEvent);
    expect(component.unit.isExpanded).toBeFalsy();
    component.onKeyupExpandOrCollapse({ keyCode: Key.Tab } as KeyboardEvent);
    expect(component.unit.isExpanded).toBeFalsy();
    component.allUnits[1].unitLogic.errorCode = 'errorCode';
    component.onKeyupExpandOrCollapse({ keyCode: Key.Space } as KeyboardEvent);
    expect(component.unit.isExpanded).toBeFalsy();
  });

  it('should check onkeyup expand or collapse 2', () => {
    component.unit.divUnitRow = undefined;
    component.onKeyupExpandOrCollapse({ keyCode: Key.Space } as KeyboardEvent);
    expect(component.unit.isExpanded).toBeTruthy();
  });

  it('should check onkeypress expand or collapse', () => {
    let event = { keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeypressExpandOrCollapse(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
    event = { keyCode: Key.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeypressExpandOrCollapse(event);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
  });

  it('should check save changes - new unit 1', () => {
    component.allUnits.push(newUnit);
    component.setUnit = newUnit;
    let unitsFacade = TestBed.get(UnitsFacade);
    spyOn(unitsFacade, 'createUnit');
    component.saveChanges();
    expect(unitsFacade.createUnit).toHaveBeenCalledWith(newUnit.toUnitVM().toDto());
    expect(component.unit.isCreateSave).toBeTruthy();
    //Try to save new record again(isCreateSave will be true now)
    component.saveChanges();
  });

  it('should check save changes - new unit 2', () => {
    component.allUnits.push(newUnit);
    component.setUnit = newUnit;
    let unitsFacade = TestBed.get(UnitsFacade);
    spyOn(unitsFacade, 'createUnit');
    component.unit.isCreateSave = true;
    component.saveChanges();
    expect(unitsFacade.createUnit).not.toHaveBeenCalled()
  });

  it('should check save changes - update unit 1', () => {
    let unitsFacade = TestBed.get(UnitsFacade);
    spyOn(unitsFacade, 'editUnit');
    component.setUnit = allUnits[0];
    component.unit.nameLogic.setValueDirect('m1');
    component.unit.aliasesLogic.setValueDirect('m1');
    component.saveChanges();
    let patch = new JsonPatch();
    patch.replace('abbreviations', component.unit.aliases);
    patch.replace('name', component.unit.name);
    expect(unitsFacade.editUnit).toHaveBeenCalledWith(component.unit.toUnitVM().toDto(), patch);
  });

  it('should check save changes - update unit 2', () => {
    let unitsFacade = TestBed.get(UnitsFacade);
    spyOn(unitsFacade, 'editUnit');
    component.setUnit = allUnits[1];
    component.saveChanges();
    expect(unitsFacade.editUnit).not.toHaveBeenCalled();
    component.onChangeType('3');
    expect(component.unit.unitTypeId).toBe('3');
    expect(component.unit.unitSystemId).toBe('2');
    expect(component.localUnitSystems.filter(lus => lus.visible).length).toBe(2);
  });

  it('should check save changes - update unit 3', () => {
    component.setUnit = allUnits[1];
    component.unit.unitLogic.setValueDirect('cm1');
    component.onChangeSystem('1');
    expect(component.unit.unitSystemId).toBe('1');
  });

  it('should validate unit key', () => {
    let valid = component.unit.unitLogic.validateKey();
    expect(valid).toBeFalsy();

    component.unit.unitLogic.setInitialValue('a1234567891234567');
    valid = component.unit.unitLogic.validateKey();
    expect(valid).toBeFalsy();
    expect(component.unit.unitLogic.errorCode).toBe('fieldMustBeFewerChars');

    component.unit.unitLogic.setInitialValue('1');
    component.unit.unitLogic.validateKey();
    expect(component.unit.unitLogic.errorCode).toBe('unitMustBeginWithNonNumber');

    component.unit.unitLogic.setInitialValue('a[');
    component.unit.unitLogic.validateKey();
    expect(component.unit.unitLogic.errorCode).toBe('fieldMustBeSpecialUnit');
  });

  it('should validate unit blur', () => {
    let valid = component.unit.unitLogic.validateBlur();
    expect(valid).toBeTruthy();

    component.allUnits[1].unitLogic.errorCode = 'errorcode';
    valid = component.unit.unitLogic.validateBlur();
    expect(valid).toBeFalsy();

    component.allUnits[1].unitLogic.errorCode = '';
    component.unit.unitLogic.setInitialValue('    ');
    component.unit.unitLogic.validateBlur();
    expect(component.unit.unitLogic.errorCode).toBe('fieldIsRequired');

    component.unit.unitLogic.setInitialValue('cm');
    component.unit.unitLogic.dirty = true;
    component.unit.unitLogic.validateBlur();
    expect(component.unit.unitLogic.errorCode).toBe('unitAlreadyExists');

    component.allUnits[1].aliasesLogic.setInitialValue('cm1');
    component.unit.unitLogic.setInitialValue('cm1');
    component.unit.unitLogic.validateBlur();
    expect(component.unit.unitLogic.errorCode).toBe('unitAliasAlreadyExistsinUnit');
    expect(component.unit.unitLogic.errorArgs).toEqual({ assetType: 'cm' });

    component.unit.unitLogic.setInitialValue('m');
    component.unit.aliasesLogic.setInitialValue('m');
    component.unit.unitLogic.validateBlur();
    expect(component.unit.aliasesLogic.errorCode).toBe('unitAliasAlreadyExists');

    component.unit.unitLogic.setInitialValue('m');
    component.unit.aliasesLogic.setInitialValue('meter');
    component.unit.unitLogic.validateBlur();
    expect(component.unit.aliasesLogic.errorCode).toBe('');
  });

  it('should validate aliases key', () => {
    let valid = component.unit.aliasesLogic.validateKey();
    expect(valid).toBeTruthy();

    component.unit.aliasesLogic.setInitialValue('1');
    component.unit.aliasesLogic.validateKey();
    expect(component.unit.aliasesLogic.errorCode).toBe('mustBeginWithNonNumberAlias');

    component.unit.aliasesLogic.setInitialValue('a[');
    component.unit.aliasesLogic.validateKey();
    expect(component.unit.aliasesLogic.errorCode).toBe('fieldMustBeSpecialAlias');
  });

  it('should validate aliases blur', () => {
    let valid = component.unit.aliasesLogic.validateBlur();
    expect(valid).toBeTruthy();

    component.allUnits[1].aliasesLogic.errorCode = 'errorcode';
    valid = component.unit.aliasesLogic.validateBlur();
    expect(valid).toBeFalsy();

    component.allUnits[1].aliasesLogic.errorCode = '';
    component.unit.aliasesLogic.setInitialValue('    ');
    component.unit.aliasesLogic.validateBlur();
    expect(component.unit.aliasesLogic.value).toBe('');

    component.unit.aliasesLogic.validateBlur();
    expect(component.unit.aliasesLogic.value).toBe('');

    component.unit.aliasesLogic.setInitialValue('cm[   ');
    component.unit.aliasesLogic.validateBlur();
    expect(component.unit.aliasesLogic.errorCode).toBe('fieldMustBeSpecialAlias');

    component.unit.aliasesLogic.setInitialValue('a1234567891234567   ');
    component.unit.aliasesLogic.validateBlur();
    expect(component.unit.aliasesLogic.errorCode).toBe('unitAliasMaxCharacter');

    component.allUnits[1].aliasesLogic.setInitialValue('cm1');
    component.unit.aliasesLogic.setInitialValue('cm1     ');
    component.unit.aliasesLogic.validateBlur();
    expect(component.unit.aliasesLogic.errorCode).toBe('unitAliasAlreadyDefinedInAnotherAlias');

    component.unit.aliasesLogic.setInitialValue('cm   ');
    component.unit.aliasesLogic.validateBlur();
    expect(component.unit.aliasesLogic.errorCode).toBe('unitAliasAlreadyExists');
    expect(component.unit.aliasesLogic.errorArgs).toEqual({ assetType: 'cm' });
  });

  it('should validate name key', () => {
    let valid = component.unit.nameLogic.validateKey();
    expect(valid).toBeTruthy();

    component.unit.nameLogic.setInitialValue('12345677891234567789123456778912345677891234567789');
    valid = component.unit.nameLogic.validateKey();
    expect(valid).toBeFalsy();
    expect(component.unit.nameLogic.errorCode).toBe('fieldMustBeFewerChars');
  });

  it('should validate name blur', () => {
    let valid = component.unit.nameLogic.validateBlur();
    expect(valid).toBeTruthy();

    component.allUnits[1].nameLogic.errorCode = 'errorCode';
    valid = component.unit.nameLogic.validateBlur();
    expect(valid).toBeFalsy();

    component.allUnits[1].nameLogic.errorCode = '';
    component.unit.nameLogic.setInitialValue('m    ');
    valid = component.unit.nameLogic.validateBlur();
    expect(valid).toBeTruthy();
  });

  it('should check row focus 1', () => {
    component.onUnitRowMouseDown({ pageX: 20, pageY: 20 } as MouseEvent);
    component.onUnitRowFocus({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);
    expect(component.unitRowPageX).toBe(20);
    expect(component.unitRowPageY).toBe(20);
    
    component.allUnits[1].unitLogic.errorCode = 'errorCode';
    spyOn(component.allUnits[1], 'setFocusOnErrorElement');
    component.onUnitRowFocus({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);
    expect(component.allUnits[1].setFocusOnErrorElement).toHaveBeenCalled();

    component.allUnits[1].unitLogic.errorCode = '';
    component.unit.unit.id = undefined;
    component.unit.isRowSelected = false;
    component.unit.isCreateSave = true;
    component.onUnitRowFocus({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);
    expect(component.unit.isRowSelected).toBeFalsy();
  });

  it('should check row focus 2', () => {
    component.onUnitRowMouseDown({ pageX: 10, pageY: 10 } as MouseEvent);
    spyOn(document, 'elementFromPoint').withArgs(component.unitRowPageX, component.unitRowPageY).and.returnValue(undefined);
    component.onUnitRowFocus({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent, true);
    expect(component.unit.isRowSelected).toBeTruthy();
  })

  it('should check row focusout', () => {
    component.unit.unit.id = undefined;
    component.unit.isCreateSave = true;
    let unitRowContainer = spyOn(component.unitRowContainer.nativeElement, 'contains');
    unitRowContainer.and.returnValue(true);
    component.onUnitRowFocusOut({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);
    expect(component.unit.isRowSelected).toBeTruthy();

    component.unit.unit.id = '1';
    component.unit.unitLogic.errorCode = 'errorCode';
    unitRowContainer.and.returnValue(false);
    component.onUnitRowFocusOut({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);
    expect(component.unit.isRowSelected).toBeTruthy();
  });

  it('should check changing unit type to length', () => {
    component.setUnit = allUnits[1];
    component.onChangeType('2');
    expect(component.unit.unitSystemId).toBe('3');
  })

  it('should check changing unit system to metric', () => {
    component.setUnit = allUnits[1];
    component.onChangeSystem('2');
    expect(component.unit.unitTypeId).toBe('1');
  })
});
