import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { UnitComponent } from './unit.component';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { HttpClientModule } from '@angular/common/http';
import { TwineCommonModule, SnackbarService, TextInputComponent } from '@hcworkspace/twine-libraries';
import { StoreModule, Store } from '@ngrx/store';
import { UnitsFacade } from '@hcworkspace/twine-persist';
import { of } from 'rxjs';
import { Unit as UnitVM } from '../models/viewmodel/unit';
import { UnitDto } from '@hcworkspace/twine-persist';
import { UnitSystemDto } from '@hcworkspace/twine-persist';
import { UnitTypeDto } from '@hcworkspace/twine-persist';
import { UnitType as UnitTypeVM } from '../models/viewmodel/unittype';
import { UnitSystem as UnitSystemVM } from '../models/viewmodel/unitsystem';
import { ChangeDetectorRef } from '@angular/core';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { EditingUnitRow } from '../models/units-model';
import { UnitRowContainerComponent, UnitRowExpandedComponent } from '@hcworkspace/units';
import { UnitOfMeasureAndMetadata } from 'libs/twine-persist/src/lib/units/models/dto/unitOfMeasureAndMetadata';

describe('UnitComponent', () => {
  let component: UnitComponent;
  let fixture: ComponentFixture<UnitComponent>;
  let unitSystems: UnitSystemDto[] = [];
  let unitTypes: UnitTypeDto[] = [];
  let allUnits: EditingUnitRow[] = [];
  let allUnitDtos: UnitDto[] = [];
  let newUnit: EditingUnitRow;

  //Unit Systems
  unitSystems.push(new UnitSystemDto('1', 'US Customery'));
  unitSystems.push(new UnitSystemDto('2', 'Metric'));
  unitSystems.push(new UnitSystemDto('3', 'None'));

  //Unit Types
  unitTypes.push(new UnitTypeDto('1', 'Length'));
  unitTypes.push(new UnitTypeDto('2', 'Count'));
  unitTypes.push(new UnitTypeDto('3', 'Area'));
  unitTypes.push(new UnitTypeDto('4', 'Time'));

  //All Units
  let unit = new UnitDto();
  unit.id = '1';
  unit.unit = 'm';
  unit.abbreviations = 'm';
  unit.name = 'm';
  unit.unitTypeId = '1';
  unit.unitSystemId = '1';
  unit.isBaseUnit = true;
  allUnitDtos.push(unit);

  unit = new UnitDto();
  unit.id = '2';
  unit.unit = 'cm';
  unit.name = 'cm';
  unit.abbreviations = 'cm';
  unit.unitTypeId = '1';
  unit.unitSystemId = '2';
  unit.definition = '1*m/100';
  unit.isDefault = true;
  allUnitDtos.push(unit);

  unit = new UnitDto();
  unit.id = '3';
  unit.unit = 'single';
  unit.unitTypeId = '2';
  unit.unitSystemId = '3';
  unit.isBaseUnit = true;
  allUnitDtos.push(unit);

  unit = new UnitDto();
  unit.id = '4';
  unit.unit = 'dozen';
  unit.unitTypeId = '2';
  unit.unitSystemId = '3';
  unit.definition = '1*single/12';
  unit.isDefault = true;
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
  unit.isBaseUnit = true;
  allUnitDtos.push(unit);

  unit = new UnitDto();
  unit.id = '8';
  unit.unit = 'minute';
  unit.unitTypeId = '4';
  unit.unitSystemId = '3';
  unit.definition = '1*second/60';
  unit.isDefault = true;
  allUnitDtos.push(unit);

  beforeEach(async(() => {
    const unitsFacadeStub = <any>{
      get unitOfMeasureAndMetadataLoaded$() {
        return of(true);
      },
      get createdId$() {
        return of(undefined);
      },
      get allUnitOfMeasureAndMetadata$() {
        return of(undefined);
      },
      get deletedUnit$() {
        return of(undefined);
      },
      get unitOfMeasureAndMetadataError$() {
        return of(undefined);
      },
      get restoredUnit$() {
        return of(undefined);
      },
      loadAllUnitOfMeasureAndMetadata: () => {},
      restoreUnit: () => {},
      clearDeletedUnit: () => {},
      clearUnitsError: () => {},
      clearRestoredUnit: () => {},
      clearUnits: () => {},
      clearCreatedUnit: () => {},

      get allUnitTypes$() {
        return of(undefined);
      },
      get unitTypesLoaded$() {
        return of(true);
      },
      loadAllUnitTypes: () => {},
      clearUnitTypes: () => {},

      get allUnitSystems$() {
        return of(undefined);
      },
      get unitSystemsLoaded$() {
        return of(true);
      },
      loadAllUnitSystems: () => {},
      clearUnitSystems: () => {}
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
      declarations: [UnitComponent, UnitRowContainerComponent, UnitRowExpandedComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        SnackbarService,
        { provide: Store },
        { provide: UnitsFacade, useFactory: () => unitsFacadeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UnitComponent);
    component = fixture.componentInstance;
    allUnits = allUnitDtos.map(unitDto => {
      let unitVM = new UnitVM();
      unitVM.loadFromDto(unitDto);
      return EditingUnitRow.fromUnitVM(unitVM, allUnitDtos);
    });
    newUnit = new EditingUnitRow();
    newUnit.unit = new UnitVM();
    newUnit.unitTypeId = '2';
    newUnit.unitSystemId = '3';
    component.allUnits = [...allUnits];
    component.allUnitsDto = [...allUnitDtos];
    component.unitTypes = [
      ...unitTypes.map(ut => {
        let utvm = new UnitTypeVM();
        utvm.loadFromDto(ut);
        return utvm;
      })
    ];
    component.unitSystems = [
      ...unitSystems.map(us => {
        let usvm = new UnitSystemVM();
        usvm.loadFromDto(us);
        return usvm;
      })
    ];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check ngOnInit calls - allUnitOfMeasureAndMetadata', () => {
    component.allUnits = [];
    component.allUnitsDto = [];
    const unitOfMeasureAndMetadata: UnitOfMeasureAndMetadata = {
      uom: [...allUnitDtos],
      unitType: unitTypes,
      unitSystem: unitSystems
    }
    let unitsFacade = TestBed.get(UnitsFacade);
    let allUnits = spyOnProperty(unitsFacade, 'allUnitOfMeasureAndMetadata$', 'get');
    allUnits.and.returnValue(of(unitOfMeasureAndMetadata));
    component.ngOnInit();
    expect(component.allUnits.length).toBe(allUnitDtos.length);
    expect(component.allUnitsDto.length).toBe(allUnitDtos.length);
    expect(component.unitTypes.length).toBe(unitTypes.length);
    expect(component.unitSystems.length).toBe(unitSystems.length);
  });

  it('should check ngOnInit calls - deletedUnit 1', () => {
    let unitsFacade = TestBed.get(UnitsFacade);
    let snackbarService = TestBed.get(SnackbarService);
    let deletedUnit = spyOnProperty(unitsFacade, 'deletedUnit$', 'get');
    component.allUnits[1].pendingDelete = true;
    deletedUnit.and.returnValue(of('2'));
    component.ngOnInit();
    expect(component.allUnits[1].pendingDelete).toBeFalsy();
    expect(component.snackBarIsOpen).toBeTruthy();
    spyOn(unitsFacade, 'restoreUnit');
    snackbarService.invokeAction();
    expect(component.allUnits[1].unit.isDeleted).toBeFalsy();
    expect(component.allUnits[1].pendingRestore).toBeTruthy();
    expect(unitsFacade.restoreUnit).toHaveBeenCalledWith(component.allUnits[1].unit.id);
  });

  it('should check ngOnInit calls - deletedUnit 2', () => {
    let unitsFacade = TestBed.get(UnitsFacade);
    let deletedUnit = spyOnProperty(unitsFacade, 'deletedUnit$', 'get');
    deletedUnit.and.returnValue(of('102'));
    spyOn(unitsFacade, 'clearDeletedUnit');
    component.ngOnInit();
    expect(unitsFacade.clearDeletedUnit).toHaveBeenCalled();
  });

  it('should check ngOnInit calls - errorUnit 1', () => {
    let unitsFacade = TestBed.get(UnitsFacade);
    let unitsError = spyOnProperty(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
    unitsError.and.returnValue(of({ id: '2', message: '424-UnitDeleteError', type: 'restore' }));
    spyOn(component.unitCantDeleteModal, 'show');
    component.ngOnInit();
    expect(component.unitCantDeleteModal.show).not.toHaveBeenCalled();
  });

  it('should check ngOnInit calls - errorUnit 2', () => {
    let unitsFacade = TestBed.get(UnitsFacade);
    let unitsError = spyOnProperty(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
    unitsError.and.returnValue(of({ id: '2', message: '424-UnitDeleteError', type: 'delete' }));
    spyOn(component.unitCantDeleteModal, 'show');
    component.ngOnInit();
    expect(component.unitCantDeleteModal.show).toHaveBeenCalled();
  });

  it('should check ngOnInit calls - errorUnit 3', () => {
    let unitsFacade = TestBed.get(UnitsFacade);
    let unitsError = spyOnProperty(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
    unitsError.and.returnValue(of({ id: '2', message: '424-UnitDeleteError', type: 'delete' }));
    component.unitCantDeleteModal = undefined;
    component.ngOnInit();
    expect(component.allUnits[1].pendingDelete).toBeFalsy();
  });

  it('should check ngOnInit calls - errorUnit 4', () => {
    let unitsFacade = TestBed.get(UnitsFacade);
    let unitsError = spyOnProperty(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
    unitsError.and.returnValue(of({ id: '2', message: 'UnitDeleteError', type: 'delete' }));
    component.allUnits[1].pendingDelete = true;
    component.ngOnInit();
    expect(component.allUnits[1].pendingDelete).toBeFalsy();
  });

  it('should check ngOnInit calls - errorUnit 5', () => {
    let unitsFacade = TestBed.get(UnitsFacade);
    let unitsError = spyOnProperty(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
    unitsError.and.returnValue(of({ id: '2', message: 'UnitRestoreError', type: 'restore' }));
    component.allUnits[1].pendingRestore = true;
    component.ngOnInit();
    expect(component.allUnits[1].pendingRestore).toBeFalsy();
    expect(component.allUnits[1].unit.isDeleted).toBeTruthy();
  });

  it('should check ngOnInit calls - errorUnit 6', () => {
    let unitsFacade = TestBed.get(UnitsFacade);
    let unitsError = spyOnProperty(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
    unitsError.and.returnValue(of({ id: '2', message: 'UnitRestoreError', type: 'restore' }));
    spyOn(unitsFacade, 'clearUnitsError');
    component.ngOnInit();
    expect(unitsFacade.clearUnitsError).toHaveBeenCalled();
  });

  it('should check ngOnInit calls - errorUnit 7', () => {
    let unitsFacade = TestBed.get(UnitsFacade);
    let unitsError = spyOnProperty(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
    unitsError.and.returnValue(of({ id: '102', message: 'UnitRestoreError', type: 'restore' }));
    spyOn(unitsFacade, 'clearUnitsError');
    component.ngOnInit();
    expect(unitsFacade.clearUnitsError).toHaveBeenCalled();
  });

  it('should check ngOnInit calls - errorUnit 8', () => {
    let unitsFacade = TestBed.get(UnitsFacade);
    let unitsError = spyOnProperty(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
    unitsError.and.returnValue(of({ id: '2', message: 'UnitRestoreError', type: 'create' }));
    spyOn(unitsFacade, 'clearUnitsError');
    component.ngOnInit();
    expect(unitsFacade.clearUnitsError).toHaveBeenCalled();
  });

  it('should check ngOnInit calls - errorUnit 9', () => {
    let unitsFacade = TestBed.get(UnitsFacade);
    let unitsError = spyOnProperty(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
    unitsError.and.returnValue(of({ id: '2', message: undefined, type: 'create' }));
    spyOn(unitsFacade, 'clearUnitsError');
    component.ngOnInit();
    expect(unitsFacade.clearUnitsError).toHaveBeenCalled();
  });

  it('should check ngOnInit calls - createUnit 1', () => {
    let unitsFacade = TestBed.get(UnitsFacade);
    let snackbarService = TestBed.get(SnackbarService);
    let createdUnit = spyOnProperty(unitsFacade, 'createdId$', 'get');
    spyOn(snackbarService, 'show');
    createdUnit.and.returnValue(of('2'));
    component.ngOnInit();
    // TODO: Expectation
    // expect(snackbarService.show).toHaveBeenCalledWith('units', SnackbarEntryMessageType.Success, component.getElementText('units.addSuccess'), SnackbarEntryActionType.None);
  });

  it('should check ngOnInit calls - createUnit 2', () => {
    let unitsFacade = TestBed.get(UnitsFacade);
    let createdUnit = spyOnProperty(unitsFacade, 'createdId$', 'get');
    createdUnit.and.returnValue(of('102'));
    spyOn(unitsFacade, 'clearCreatedUnit');
    component.ngOnInit();
    expect(unitsFacade.clearCreatedUnit).toHaveBeenCalled();
  });

  it('should check ngOnInit calls - restoreUnit 1', () => {
    let unitsFacade = TestBed.get(UnitsFacade);
    let restoredUnit = spyOnProperty(unitsFacade, 'restoredUnit$', 'get');
    component.allUnits[1].pendingRestore = true;
    restoredUnit.and.returnValue(of('2'));
    component.ngOnInit();
    expect(component.allUnits[1].pendingRestore).toBeFalsy();
  });

  it('should check ngOnInit calls - restoreUnit 2', () => {
    let unitsFacade = TestBed.get(UnitsFacade);
    let restoredUnit = spyOnProperty(unitsFacade, 'restoredUnit$', 'get');
    restoredUnit.and.returnValue(of('102'));
    spyOn(unitsFacade, 'clearRestoredUnit');
    component.ngOnInit();
    expect(unitsFacade.clearRestoredUnit).toHaveBeenCalled();
  });

  it('should check ngOnInit calls - unitOfMeasureAndMetadataLoaded', () => {
    let unitsFacade = TestBed.get(UnitsFacade);
    let unitOfMeasureAndMetadataLoaded = spyOnProperty(unitsFacade, 'unitOfMeasureAndMetadataLoaded$', 'get');
    component.unitsLoaded = false;
    unitOfMeasureAndMetadataLoaded.and.returnValue(of(false));
    component.ngOnInit();
    expect(component.unitsLoaded).toBeFalsy();
  });

  it('should check ngOnInit calls - UnitTypes', () => {
    let unitTypesFacade = TestBed.get(UnitsFacade);
    let allUnitTypes = spyOnProperty(unitTypesFacade, 'allUnitTypes$', 'get');
    allUnitTypes.and.returnValue(of(unitTypes));
    component.ngOnInit();
    expect(component.unitTypes.length).toBe(unitTypes.length);
  });

  it('should check ngOnInit calls - UnitSystems', () => {
    let unitSystemsFacade = TestBed.get(UnitsFacade);
    let allUnitSystems = spyOnProperty(unitSystemsFacade, 'allUnitSystems$', 'get');
    allUnitSystems.and.returnValue(of(unitSystems));
    component.ngOnInit();
    expect(component.unitSystems.length).toBe(unitSystems.length);
  });

  it('should check new row delete', () => {
    component.onNewRowDelete(allUnits[1]);
    expect(component.allUnits.length).toBe(7);
    expect(component.allUnits.find(unit => unit.unit.id === '2')).toBeUndefined();
  });

  it('should check unit cant delete ok click', () => {
    let unit = component.allUnits[0];
    component.allUnits = [component.allUnits[0]];
    spyOn(unit, 'setFocusOnErrorElement');
    component.unitCantDeleteOkClick();
    expect(unit.setFocusOnErrorElement).not.toHaveBeenCalled();
    unit.unitLogic.errorCode = 'errorCode';
    component.unitCantDeleteOkClick();
    expect(unit.setFocusOnErrorElement).toHaveBeenCalled();
  });

  it('should check undo delete', () => {
    let unitsFacade = TestBed.get(UnitsFacade);
    spyOn(unitsFacade, 'restoreUnit');
    component.onUndoDelete(undefined);
    expect(unitsFacade.restoreUnit).not.toHaveBeenCalled();
  });

  it('should check add unit 1', () => {
    component.allUnits = [];
    component.addUnit();
    expect(component.allUnits.length).toBe(1);
    expect(component.hasUnitError).toBeTruthy();
    component.addUnit();
    expect(component.allUnits.length).toBe(1);
  });

  it('should check add unit 2', () => {
    component.allUnits = [component.allUnits[2]];
    component.addUnit();
    expect(component.allUnits.length).toBe(2);
    expect(component.allUnits[1].unitTypeId).toBe('2');
    expect(component.allUnits[1].unitSystemId).toBe('3');
    expect(component.allUnits[1].defaultConversionUnitID).toBeUndefined();
    expect(component.allUnits[1].targetUnitID).toBe(component.allUnits[0].unit.id);
  });

  it('should check add unit - mock editing unit row to check focus', () => {
    component.allUnits = [];
    let newUnit = allUnits[0];
    newUnit.unit.id = undefined;
    newUnit.unitInput = new TextInputComponent({ detectChanges: () => {} } as ChangeDetectorRef);
    let fromUnitVM = spyOn(EditingUnitRow, 'fromUnitVM');
    fromUnitVM.and.returnValue(newUnit);
    component.addUnit();
    expect(component.allUnits.length).toBe(1);
  });

  //Some weirdness happening not calling both function in setTimeout. So i seperated it.
  it('should check add unit- mock editing unit row to check scrollIntoView', () => {
    component.allUnits = [];
    let newUnit = allUnits[0];
    newUnit.unit.id = undefined;
    newUnit.divUnitRow = document.createElement('div');
    let fromUnitVM = spyOn(EditingUnitRow, 'fromUnitVM');
    fromUnitVM.and.returnValue(newUnit);
    component.addUnit();
    expect(component.allUnits.length).toBe(1);
  });

  it('should check setup units', () => {
    component.setUpUnits([]);
    expect(component.allUnits.length).toBe(0);
    component.allUnits = [allUnits[0]];
    component.setUpUnits([allUnitDtos[1]]);
    expect(component.allUnits.length).toBe(1);
    expect(component.allUnits[0].unit.id).toBe('2');
    component.setUpUnits([allUnitDtos[1]]);
    component.allUnits[0].unitLogic.errorCode = 'errorCode';
    spyOn(component.allUnits[0], 'applyVMChanges');
    component.setUpUnits([allUnitDtos[1]]);
    expect(component.allUnits[0].applyVMChanges).not.toHaveBeenCalled();
    component.allUnits[0].unitLogic.errorCode = '';
    component.allUnits[0].unit.id = undefined;
    component.allUnits[0].unitInput = new TextInputComponent({ detectChanges: () => {} } as ChangeDetectorRef);
    component.allUnits[0].unitInput.input = {
      nativeElement: {
        focus: () => {}
      }
    };
    component.allUnits[0].isCreateSave = true;
    component.setUpUnits([allUnitDtos[1]]);
    expect(component.allUnits[0].isCreateSave).toBeFalsy();
  });

  it('should check setup units - with lastfocuselement', () => {
    component.setUpUnits([]);
    expect(component.allUnits.length).toBe(0);
    component.allUnits = [allUnits[0]];
    component.setUpUnits([allUnitDtos[1]]);
    expect(component.allUnits.length).toBe(1);
    expect(component.allUnits[0].unit.id).toBe('2');
    component.allUnits[0].unit.id = undefined;
    component.allUnits[0].divUnitRow = document.createElement('div');
    component.allUnits[0].lastFocusElement = document.createElement('div');
    component.allUnits[0].divUnitRow.append(component.allUnits[0].lastFocusElement);
    component.allUnits[0].isCreateSave = true;
    component.setUpUnits([allUnitDtos[1]]);
    expect(component.allUnits[0].isCreateSave).toBeFalsy();
    component.allUnits[0].unit.id = undefined;
    component.allUnits[0].isCreateSave = true;
    component.setUpUnits([allUnitDtos[1]]);
    expect(component.allUnits[0].isCreateSave).toBeFalsy();
  });

  it('should check setup units 3 - new unit without focus element', () => {
    component.setUpUnits([]);
    expect(component.allUnits.length).toBe(0);
    component.allUnits = [allUnits[0]];
    component.setUpUnits([allUnitDtos[1]]);
    expect(component.allUnits.length).toBe(1);
    expect(component.allUnits[0].unit.id).toBe('2');
    component.allUnits[0].unit.id = undefined;
    component.allUnits[0].isCreateSave = true;
    component.setUpUnits([allUnitDtos[1]]);
    expect(component.allUnits[0].isCreateSave).toBeFalsy();
  });
});
