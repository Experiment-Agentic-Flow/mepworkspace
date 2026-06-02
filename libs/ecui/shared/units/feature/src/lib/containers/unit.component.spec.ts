import { ChangeDetectorRef, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { EditingUnitRow, UnitDto, UnitOfMeasureAndMetadata, UnitRepository, UnitsFacade, UnitSystemDto, UnitSystem as UnitSystemVM, UnitTypeDto, UnitType as UnitTypeVM, Unit as UnitVM } from '@hcworkspace/ecui/shared/units/data-access';
import { BreadcrumbComponent, BsSimpleModalComponent, ComboTitleComponent, MoreMenuComponent, SectionHeaderComponent, SnackbarService, SpinnerComponent, TextInputComponent } from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { UnitComponent } from './unit.component';
import { UnitRowContainerComponent } from '../components/unit-row-container/unit-row-container.component';
import { UnitRowExpandedComponent } from '../components/unit-row-expanded/unit-row-expanded.component';

describe('UnitComponent', () => {
  let component: UnitComponent;
  let fixture: ComponentFixture<UnitComponent>;
  let unitSystems: UnitSystemDto[];
  let unitTypes: UnitTypeDto[];
  let allUnits: EditingUnitRow[];
  let allUnitDtos: UnitDto[];
  let newUnit: EditingUnitRow;

  beforeEach(async() => {
    const unitRepositoryStub = <any>{
      reset: () => {
        return false;
      }
    };

    //Unit Systems
    unitSystems = [];
    unitSystems.push(new UnitSystemDto('1', 'US Customary'));
    unitSystems.push(new UnitSystemDto('2', 'Metric'));
    unitSystems.push(new UnitSystemDto('3', 'None'));

    //Unit Types
    unitTypes = [];
    unitTypes.push(new UnitTypeDto('1', 'Length'));
    unitTypes.push(new UnitTypeDto('2', 'Count'));
    unitTypes.push(new UnitTypeDto('3', 'Area'));
    unitTypes.push(new UnitTypeDto('4', 'Time'));

    //All Units
    allUnitDtos = [];
    let unit = new UnitDto();
    unit.id = '1';
    unit.code = 'm';
    unit.aliasCodes = 'm';
    unit.name = 'm';
    unit.unitTypeId = '1';
    unit.unitSystemId = '1';
    unit.isBaseUnit = true;
    allUnitDtos.push(unit);

    unit = new UnitDto();
    unit.id = '2';
    unit.code = 'cm';
    unit.name = 'cm';
    unit.aliasCodes = 'cm';
    unit.unitTypeId = '1';
    unit.unitSystemId = '2';
    unit.definition = '1*m/100';
    unit.isDefault = true;
    allUnitDtos.push(unit);

    unit = new UnitDto();
    unit.id = '3';
    unit.code = 'single';
    unit.unitTypeId = '2';
    unit.unitSystemId = '3';
    unit.isBaseUnit = true;
    allUnitDtos.push(unit);

    unit = new UnitDto();
    unit.id = '4';
    unit.code = 'dozen';
    unit.unitTypeId = '2';
    unit.unitSystemId = '3';
    unit.definition = '1*single/12';
    unit.isDefault = true;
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
    unit.isBaseUnit = true;
    allUnitDtos.push(unit);

    unit = new UnitDto();
    unit.id = '8';
    unit.code = 'minute';
    unit.unitTypeId = '4';
    unit.unitSystemId = '3';
    unit.definition = '1*second/60';
    unit.isDefault = true;
    allUnitDtos.push(unit);

    const unitsFacadeStub = <any>{
      get unitOfMeasureAndMetadataLoaded$() {
        return of(true);
      },
      get createdId$() {
        return of(undefined);
      },
      get getCreated$() {
        return of(undefined);
      },
      get getUpdated$() {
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
      clearUpdatedUnit: () => {},
      clearCreatedUnit: () => {}
    };

    await TestBed.configureTestingModule({
      imports: [
        ComboTitleComponent,
        FormsModule,
        UtilsCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({}),
        UnitComponent, UnitRowContainerComponent, UnitRowExpandedComponent, SectionHeaderComponent,
        BreadcrumbComponent, SpinnerComponent, BsSimpleModalComponent, MockComponent(MoreMenuComponent)
      ],
      providers: [
        SnackbarService,
        { provide: Store },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(UnitComponent);
    component = fixture.componentInstance;
    component.unitTypes = [
      ...unitTypes.map(ut => {
        const utvm = new UnitTypeVM();
        utvm.loadFromDto(ut);
        return utvm;
      })
    ];
    component.unitSystems = [
      ...unitSystems.map(us => {
        const usvm = new UnitSystemVM();
        usvm.loadFromDto(us);
        return usvm;
      })
    ];
    allUnits = allUnitDtos.map(unitDto => {
      const unitVM = new UnitVM();
      unitVM.loadFromDto(unitDto, component.unitTypes, component.unitSystems);
      return EditingUnitRow.fromUnitVM(unitVM, allUnitDtos);
    });
    newUnit = new EditingUnitRow();
    newUnit.unit = new UnitVM();
    newUnit.unitType.id = '2';
    newUnit.unitSystem.id = '3';
    component.allUnitRows = [...allUnits];
    component.allUnitsDto = [...allUnitDtos];
    fixture.detectChanges();
  });

  afterEach(() => {
    // There are some static methods being spied on that need to be restored.
    jest.restoreAllMocks();
  });

  describe('component creation', () => {

    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });

  });

  describe('ngOnInit', () => {

    it('should populate unit rows, types, systems, and displayed rows when allUnitOfMeasureAndMetadata$ emits data', () => {
      component.allUnitRows = [];
      component.allUnitsDto = [];
      const unitOfMeasureAndMetadata: UnitOfMeasureAndMetadata = {
        uom: [...allUnitDtos],
        unitType: unitTypes,
        unitSystem: unitSystems
      };
      const unitsFacade = TestBed.inject(UnitsFacade);
      const allUnitsSpy = jest.spyOn(unitsFacade, 'allUnitOfMeasureAndMetadata$', 'get');
      allUnitsSpy.mockReturnValue(of(unitOfMeasureAndMetadata) as any);
      component.ngOnInit();
      expect(component.allUnitRows.length).toBe(allUnitDtos.length);
      expect(component.allUnitsDto.length).toBe(allUnitDtos.length);
      expect(component.unitTypes.length).toBe(unitTypes.length);
      expect(component.unitSystems.length).toBe(unitSystems.length);
      expect(component.displayedUnitRows.length).toBe(allUnitDtos.length);
      expect(component.columnHeadersLogic.rows.length).toBe(allUnitDtos.length);
    });
    ///* rewrite these
    it('should clear pendingDelete and show snackbar with undo action when deletedUnit$ emits a valid unit id', () => {
      const unitsFacade = TestBed.inject(UnitsFacade);
      const snackbarService = TestBed.inject(SnackbarService);
      const deletedUnit = jest.spyOn(unitsFacade, 'deletedUnit$', 'get');
      jest.spyOn(unitsFacade, 'clearDeletedUnit');
      jest.spyOn(unitsFacade, 'restoreUnit');
      component.allUnitRows[1].pendingDelete = true;
      deletedUnit.mockReturnValue(of('2') as any);
      component.ngOnInit();
      expect(component.allUnitRows[1].pendingDelete).toBeFalsy();
      expect(component.snackBarIsOpen).toBeTruthy();
      expect(unitsFacade.clearDeletedUnit).toHaveBeenCalled();
      snackbarService.invokeAction();
      expect(component.allUnitRows[1].unit.isDeleted).toBeFalsy();
      expect(component.allUnitRows[1].pendingRestore).toBeTruthy();
      expect(unitsFacade.restoreUnit).toHaveBeenCalledWith(component.allUnitRows[1].unit.id);
    });

    it('should call clearDeletedUnit without showing snackbar when deletedUnit$ emits an unknown unit id', () => {
      const unitsFacade = TestBed.inject(UnitsFacade);
      const deletedUnit = jest.spyOn(unitsFacade, 'deletedUnit$', 'get');
      deletedUnit.mockReturnValue(of('102') as any);
      jest.spyOn(unitsFacade, 'clearDeletedUnit');
      component.ngOnInit();
      expect(unitsFacade.clearDeletedUnit).toHaveBeenCalled();
      expect(component.snackBarIsOpen).toBeFalsy();
    });

    it('should not show cant-delete modal when error type is restore', () => {
      const unitsFacade = TestBed.inject(UnitsFacade);
      const unitsError = jest.spyOn(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
      unitsError.mockReturnValue(of({ id: '2', message: '424-UnitDeleteError', type: 'restore' }) as any);
      jest.spyOn(component.unitCantDeleteModal, 'show');
      component.ngOnInit();
      expect(component.unitCantDeleteModal.show).not.toHaveBeenCalled();
    });

    it('should show cant-delete modal when error type is delete with 424 code', () => {
      const unitsFacade = TestBed.inject(UnitsFacade);
      const unitsError = jest.spyOn(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
      unitsError.mockReturnValue(of({ id: '2', message: '424-UnitDeleteError', type: 'delete' }) as any);
      jest.spyOn(component.unitCantDeleteModal, 'show');
      component.ngOnInit();
      expect(component.unitCantDeleteModal.show).toHaveBeenCalled();
    });

    it('should not throw when unitCantDeleteModal is undefined and error type is delete with 424 code', () => {
      const unitsFacade = TestBed.inject(UnitsFacade);
      const unitsError = jest.spyOn(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
      unitsError.mockReturnValue(of({ id: '2', message: '424-UnitDeleteError', type: 'delete' }) as any);
      component.unitCantDeleteModal = undefined;
      component.ngOnInit();
      expect(component.allUnitRows[1].pendingDelete).toBeFalsy();
    });

    it('should set pendingDelete to false when error type is delete without 424 code', () => {
      const unitsFacade = TestBed.inject(UnitsFacade);
      const unitsError = jest.spyOn(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
      unitsError.mockReturnValue(of({ id: '2', message: 'UnitDeleteError', type: 'delete' }) as any);
      component.allUnitRows[1].pendingDelete = true;
      component.ngOnInit();
      expect(component.allUnitRows[1].pendingDelete).toBeFalsy();
    });

    it('should set isDeleted to true and pendingRestore to false when error type is restore', () => {
      const unitsFacade = TestBed.inject(UnitsFacade);
      const unitsError = jest.spyOn(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
      unitsError.mockReturnValue(of({ id: '2', message: 'UnitRestoreError', type: 'restore' }) as any);
      component.allUnitRows[1].pendingRestore = true;
      component.allUnitRows[1].unit.isDeleted = false;
      component.ngOnInit();
      expect(component.allUnitRows[1].pendingRestore).toBeFalsy();
      expect(component.allUnitRows[1].unit.isDeleted).toBeTruthy();
    });

    it('should call clearUnitsError when error type is restore', () => {
      const unitsFacade = TestBed.inject(UnitsFacade);
      const unitsError = jest.spyOn(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
      unitsError.mockReturnValue(of({ id: '2', message: 'UnitRestoreError', type: 'restore' }) as any);
      jest.spyOn(unitsFacade, 'clearUnitsError');
      component.ngOnInit();
      expect(unitsFacade.clearUnitsError).toHaveBeenCalled();
    });

    it('should call clearUnitsError when error has unknown unit id', () => {
      const unitsFacade = TestBed.inject(UnitsFacade);
      const unitsError = jest.spyOn(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
      unitsError.mockReturnValue(of({ id: '102', message: 'UnitRestoreError', type: 'restore' }) as any);
      jest.spyOn(unitsFacade, 'clearUnitsError');
      component.ngOnInit();
      expect(unitsFacade.clearUnitsError).toHaveBeenCalled();
    });

    it('should show error snackbar and call clearUnitsError when error type is create', () => {
      const unitsFacade = TestBed.inject(UnitsFacade);
      const snackbarService = TestBed.inject(SnackbarService);
      const unitsError = jest.spyOn(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
      unitsError.mockReturnValue(of({ id: '2', message: 'UnitRestoreError', type: 'create' }) as any);
      jest.spyOn(unitsFacade, 'clearUnitsError');
      jest.spyOn(snackbarService, 'show');
      component.ngOnInit();
      expect(unitsFacade.clearUnitsError).toHaveBeenCalled();
      expect(snackbarService.show).toHaveBeenCalled();
    });

    it('should call clearUnitsError without showing snackbar when error message is undefined', () => {
      const unitsFacade = TestBed.inject(UnitsFacade);
      const snackbarService = TestBed.inject(SnackbarService);
      const unitsError = jest.spyOn(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
      unitsError.mockReturnValue(of({ id: '2', message: undefined, type: 'create' }) as any);
      jest.spyOn(unitsFacade, 'clearUnitsError');
      jest.spyOn(snackbarService, 'show');
      component.ngOnInit();
      expect(unitsFacade.clearUnitsError).toHaveBeenCalled();
      expect(snackbarService.show).not.toHaveBeenCalled();
    });

    it('should call clearCreatedUnit when getCreated$ emits an unknown unit id', () => {
      const unitsFacade = TestBed.inject(UnitsFacade);
      const getCreated = jest.spyOn(unitsFacade, 'getCreated$', 'get');
      getCreated.mockReturnValue(of({ id: '102' } as any));
      jest.spyOn(unitsFacade, 'clearCreatedUnit');
      component.ngOnInit();
      expect(unitsFacade.clearCreatedUnit).toHaveBeenCalled();
    });

    it('should set pendingRestore to false when restoredUnit$ emits a valid unit id', () => {
      const unitsFacade = TestBed.inject(UnitsFacade);
      const restoredUnit = jest.spyOn(unitsFacade, 'restoredUnit$', 'get');
      component.allUnitRows[1].pendingRestore = true;
      restoredUnit.mockReturnValue(of('2') as any);
      component.ngOnInit();
      expect(component.allUnitRows[1].pendingRestore).toBeFalsy();
    });

    it('should call clearRestoredUnit when restoredUnit$ emits an unknown unit id', () => {
      const unitsFacade = TestBed.inject(UnitsFacade);
      const restoredUnit = jest.spyOn(unitsFacade, 'restoredUnit$', 'get');
      restoredUnit.mockReturnValue(of('102') as any);
      jest.spyOn(unitsFacade, 'clearRestoredUnit');
      component.ngOnInit();
      expect(unitsFacade.clearRestoredUnit).toHaveBeenCalled();
    });

    it('should keep unitsLoaded as false when unitOfMeasureAndMetadataLoaded$ emits false', () => {
      const unitsFacade = TestBed.inject(UnitsFacade);
      const unitOfMeasureAndMetadataLoaded = jest.spyOn(unitsFacade, 'unitOfMeasureAndMetadataLoaded$', 'get');
      component.unitsLoaded = false;
      unitOfMeasureAndMetadataLoaded.mockReturnValue(of(false) as any);
      component.ngOnInit();
      expect(component.unitsLoaded).toBeFalsy();
    });

  });

  describe('onNewRowDelete', () => {

    it('should remove the specified unit row from allUnitRows and displayedUnitRows when onNewRowDelete is called', () => {
      component.displayedUnitRows = [...component.allUnitRows];
      component.onNewRowDelete(allUnits[1]);
      expect(component.allUnitRows.length).toBe(7);
      expect(component.allUnitRows.find(unit => unit.unit.id === '2')).toBeUndefined();
      expect(component.displayedUnitRows.find(unit => unit.unit.id === '2')).toBeUndefined();
      expect(component.columnHeadersLogic.rows).toBe(component.displayedUnitRows);
    });

  });

  describe('unitCantDeleteOkClick', () => {

    it('should call setFocusOnErrorElement on the unit with an error when unitCantDeleteOkClick is called', () => {
      const unit = component.allUnitRows[0];
      component.allUnitRows = [component.allUnitRows[0]];
      jest.spyOn(unit, 'setFocusOnErrorElement');
      component.unitCantDeleteOkClick();
      expect(unit.setFocusOnErrorElement).not.toHaveBeenCalled();
      unit.codeLogic.errorCode = 'errorCode';
      component.unitCantDeleteOkClick();
      expect(unit.setFocusOnErrorElement).toHaveBeenCalled();
    });

  });

  describe('onUndoDelete', () => {

    it('should not call restoreUnit when onUndoDelete is called with undefined data, and should restore unit when called with valid data', () => {
      const unitsFacade = TestBed.inject(UnitsFacade);
      jest.spyOn(unitsFacade, 'restoreUnit');
      component.onUndoDelete(undefined);
      expect(unitsFacade.restoreUnit).not.toHaveBeenCalled();

      const targetUnit = component.allUnitRows[0];
      component.onUndoDelete(targetUnit);
      expect(targetUnit.unit.isDeleted).toBeFalsy();
      expect(targetUnit.pendingRestore).toBeTruthy();
      expect(unitsFacade.restoreUnit).toHaveBeenCalledWith(targetUnit.unit.id);
    });

  });

  describe('addUnit', () => {

    it('should add one new unit row and prevent adding more when hasUnitError is true', () => {
      component.allUnitRows = [];
      component.addUnit();
      expect(component.allUnitRows.length).toBe(1);
      expect(component.hasUnitError).toBeTruthy();
      component.addUnit();
      expect(component.allUnitRows.length).toBe(1);
    });

    it('should set unit type, unit system, and targetUnitID when addUnit is called with existing units', () => {
      component.allUnitRows = [component.allUnitRows[2]];
      component.addUnit();
      expect(component.allUnitRows.length).toBe(2);
      expect(component.allUnitRows[1].unitType.id).toBe('2');
      expect(component.allUnitRows[1].unitSystem.id).toBe('3');
      expect(component.allUnitRows[1].defaultConversionUnitCode).toBeUndefined();
      expect(component.allUnitRows[1].targetUnitID).toBe(component.allUnitRows[0].unit.id);
    });

    it('should add unit row and set focus when unitInput is present', () => {
      component.allUnitRows = [];
      const newUnit = allUnits[0];
      newUnit.unit.id = undefined;
      newUnit.unitInput = new TextInputComponent({ detectChanges: () => {} } as ChangeDetectorRef);
      const fromUnitVM = jest.spyOn(EditingUnitRow, 'fromUnitVM');
      fromUnitVM.mockReturnValue(newUnit as any);
      component.addUnit();
      expect(component.allUnitRows.length).toBe(1);
    });

    //Some weirdness happening not calling both function in setTimeout. So i seperated it.
    it('should add unit row and scroll into view when divUnitRow is present', () => {
      component.allUnitRows = [];
      const newUnit = allUnits[0];
      newUnit.unit.id = undefined;
      newUnit.divUnitRow = document.createElement('div');
      const fromUnitVM = jest.spyOn(EditingUnitRow, 'fromUnitVM');
      fromUnitVM.mockReturnValue(newUnit as any);
      component.addUnit();
      expect(component.allUnitRows.length).toBe(1);
    });

  });

  describe('setUpUnits', () => {

    it('should build unit rows correctly given various existing unit states when setUpUnits is called', () => {
      component.setUpUnits([]);
      expect(component.allUnitRows.length).toBe(0);
      component.allUnitRows = [allUnits[0]];
      component.setUpUnits([allUnitDtos[1]]);
      expect(component.allUnitRows.length).toBe(1);
      expect(component.allUnitRows[0].unit.id).toBe('2');
      component.setUpUnits([allUnitDtos[1]]);
      component.allUnitRows[0].codeLogic.errorCode = 'errorCode';
      jest.spyOn(component.allUnitRows[0], 'applyVMChanges');
      component.setUpUnits([allUnitDtos[1]]);
      expect(component.allUnitRows[0].applyVMChanges).not.toHaveBeenCalled();
      component.allUnitRows[0].codeLogic.errorCode = '';
      component.allUnitRows[0].unit.id = undefined;
      component.allUnitRows[0].unitInput = new TextInputComponent({ detectChanges: () => {} } as ChangeDetectorRef);
      component.allUnitRows[0].unitInput.input = {
        nativeElement: {
          focus: () => {}
        }
      };
      component.allUnitRows[0].isCreateSave = true;
      component.setUpUnits([allUnitDtos[1]]);
      expect(component.allUnitRows[0].isCreateSave).toBeFalsy();
    });

    it('should handle scroll focus when lastFocusElement is inside divUnitRow', () => {
      component.setUpUnits([]);
      expect(component.allUnitRows.length).toBe(0);
      component.allUnitRows = [allUnits[0]];
      component.setUpUnits([allUnitDtos[1]]);
      expect(component.allUnitRows.length).toBe(1);
      expect(component.allUnitRows[0].unit.id).toBe('2');
      component.allUnitRows[0].unit.id = undefined;
      component.allUnitRows[0].divUnitRow = document.createElement('div');
      component.allUnitRows[0].lastFocusElement = document.createElement('div');
      component.allUnitRows[0].divUnitRow.append(component.allUnitRows[0].lastFocusElement);
      component.allUnitRows[0].isCreateSave = true;
      component.setUpUnits([allUnitDtos[1]]);
      expect(component.allUnitRows[0].isCreateSave).toBeFalsy();
      component.allUnitRows[0].unit.id = undefined;
      component.allUnitRows[0].isCreateSave = true;
      component.setUpUnits([allUnitDtos[1]]);
      expect(component.allUnitRows[0].isCreateSave).toBeFalsy();
    });

    it('should set isCreateSave to false when setUpUnits is called and new unit has no focus element', () => {
      component.setUpUnits([]);
      expect(component.allUnitRows.length).toBe(0);
      component.allUnitRows = [allUnits[0]];
      component.setUpUnits([allUnitDtos[1]]);
      expect(component.allUnitRows.length).toBe(1);
      expect(component.allUnitRows[0].unit.id).toBe('2');
      component.allUnitRows[0].unit.id = undefined;
      component.allUnitRows[0].isCreateSave = true;
      component.setUpUnits([allUnitDtos[1]]);
      expect(component.allUnitRows[0].isCreateSave).toBeFalsy();
    });

  });

  describe('showSpaceOnNewRowError', () => {

    it('should set showSpace to true when showSpaceOnNewRowError is called with true', () => {
      component.showSpace = false;
      component.allUnitRows = allUnits;
      component.allUnitRows[component.allUnitRows.length - 1].divUnitRow = undefined;
      component.showSpaceOnNewRowError(true);
      expect(component.showSpace).toBeTruthy();

      component.showSpace = false;
      component.allUnitRows[component.allUnitRows.length - 1].divUnitRow = {} as HTMLElement;
      component.showSpaceOnNewRowError(true);
      expect(component.showSpace).toBeTruthy();
    });

  });

  describe('onSearchGo', () => {

    it('should filter displayed rows to only matching units when onSearchGo is called with search text', () => {
      component.allUnitRows = allUnits;
      component.searchState.searchInputText = "acre";
      component.onSearchGo();
      expect(component.columnHeadersLogic.rows.length).toBe(1);
      expect(component.columnHeadersLogic.rows[0].unitCode).toBe('acre');
    });

  });

  describe('onSearchClear', () => {

    it('should restore all unit rows to displayedUnitRows when onSearchClear is called', () => {
      component.allUnitRows = allUnits;
      component.searchState.searchInputText = "acre";
      component.onSearchClear();
      expect(component.columnHeadersLogic.rows.length).toBe(component.allUnitRows.length);
    });

  });

  describe('resortedRows', () => {

    it('should update displayedUnitRows to reflect current columnHeadersLogic rows when resortedRows is called', () => {
      component.columnHeadersLogic.rows = allUnits;
      component.displayedUnitRows = [];
      component.resortedRows();
      expect(component.displayedUnitRows.length).toBe(allUnits.length);
      expect(component.displayedUnitRows).toEqual(allUnits);
    });

  });

});
