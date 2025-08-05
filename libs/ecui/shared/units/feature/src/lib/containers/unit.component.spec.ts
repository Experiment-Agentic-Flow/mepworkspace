import { HttpClientModule } from '@angular/common/http';
import { ChangeDetectorRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { EditingUnitRow, UnitDto, UnitOfMeasureAndMetadata, UnitRepository, UnitsFacade, UnitSystemDto, UnitSystem as UnitSystemVM, UnitTypeDto, UnitType as UnitTypeVM, Unit as UnitVM } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitRowContainerComponent, UnitRowExpandedComponent } from '@hcworkspace/ecui/shared/units/feature';
import { BreadcrumbComponent, BsSimpleModalComponent, ComboTitleComponent, MoreMenuComponent, PrimaryButtonComponent, SectionHeaderComponent, SnackbarService, SpinnerComponent, TextInputComponent } from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { UnitComponent } from './unit.component';

describe('UnitComponent', () => {
  let component: UnitComponent;
  let fixture: ComponentFixture<UnitComponent>;
  const unitSystems: UnitSystemDto[] = [];
  const unitTypes: UnitTypeDto[] = [];
  let allUnits: EditingUnitRow[] = [];
  const allUnitDtos: UnitDto[] = [];
  let newUnit: EditingUnitRow;

  //Unit Systems
  unitSystems.push(new UnitSystemDto('1', 'US Customary'));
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

  beforeEach(async() => {
      const unitRepositoryStub = <any>{
          reset: () => {
              return false;
          }
      };

      // const unitServiceStub: UnitService = <any>{
      //   getUnits() {},
      //   add() {},
      //   update() {},
      //   delete() {},
      //   restore() {},
      //   getUnitsMetaData() {}
      // };
            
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
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        UtilsCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({})
      ],
      declarations: [UnitComponent, UnitRowContainerComponent, UnitRowExpandedComponent, ComboTitleComponent, SectionHeaderComponent,BreadcrumbComponent, PrimaryButtonComponent, SpinnerComponent, BsSimpleModalComponent, MockComponent(MoreMenuComponent)],
      providers: [
        SnackbarService,
        { provide: Store },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        //{ provide: UnitService, useFactory: () => unitServiceStub },        
        { provide: UnitsFacade, useFactory: () => unitsFacadeStub }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UnitComponent);
    component = fixture.componentInstance;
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
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check ngOnInit calls - allUnitOfMeasureAndMetadata', () => {
    component.allUnitRows = [];
    component.allUnitsDto = [];
    const unitOfMeasureAndMetadata: UnitOfMeasureAndMetadata = {
      uom: [...allUnitDtos],
      unitType: unitTypes,
      unitSystem: unitSystems
    };
    const unitsFacade = TestBed.inject(UnitsFacade);
    const allUnits = spyOnProperty(unitsFacade, 'allUnitOfMeasureAndMetadata$', 'get');
    allUnits.and.returnValue(of(unitOfMeasureAndMetadata) as any);
    component.ngOnInit();
    expect(component.allUnitRows.length).toBe(allUnitDtos.length);
    expect(component.allUnitsDto.length).toBe(allUnitDtos.length);
    expect(component.unitTypes.length).toBe(unitTypes.length);
    expect(component.unitSystems.length).toBe(unitSystems.length);
  });
///* rewrite these
  it('should check ngOnInit calls - deletedUnit 1', () => {
    const unitsFacade = TestBed.inject(UnitsFacade);
    const snackbarService = TestBed.inject(SnackbarService);
    const deletedUnit = spyOnProperty(unitsFacade, 'deletedUnit$', 'get');
    component.allUnitRows[1].pendingDelete = true;
    deletedUnit.and.returnValue(of('2') as any);
    component.ngOnInit();
    expect(component.allUnitRows[1].pendingDelete).toBeFalsy();
    expect(component.snackBarIsOpen).toBeTruthy();
    spyOn(unitsFacade, 'restoreUnit');
    snackbarService.invokeAction();
    expect(component.allUnitRows[1].unit.isDeleted).toBeFalsy();
    expect(component.allUnitRows[1].pendingRestore).toBeTruthy();
    expect(unitsFacade.restoreUnit).toHaveBeenCalledWith(component.allUnitRows[1].unit.id);
  });

  it('should check ngOnInit calls - deletedUnit 2', () => {
    const unitsFacade = TestBed.inject(UnitsFacade);
    const deletedUnit = spyOnProperty(unitsFacade, 'deletedUnit$', 'get');
    deletedUnit.and.returnValue(of('102') as any);
    spyOn(unitsFacade, 'clearDeletedUnit');
    component.ngOnInit();
    expect(unitsFacade.clearDeletedUnit).toHaveBeenCalled();
  });

  it('should check ngOnInit calls - errorUnit 1', () => {
    const unitsFacade = TestBed.inject(UnitsFacade);
    const unitsError = spyOnProperty(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
    unitsError.and.returnValue(of({ id: '2', message: '424-UnitDeleteError', type: 'restore' }) as any);
    spyOn(component.unitCantDeleteModal, 'show');
    component.ngOnInit();
    expect(component.unitCantDeleteModal.show).not.toHaveBeenCalled();
  });

  it('should check ngOnInit calls - errorUnit 2', () => {
    const unitsFacade = TestBed.inject(UnitsFacade);
    const unitsError = spyOnProperty(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
    unitsError.and.returnValue(of({ id: '2', message: '424-UnitDeleteError', type: 'delete' }) as any);
    spyOn(component.unitCantDeleteModal, 'show');
    component.ngOnInit();
    expect(component.unitCantDeleteModal.show).toHaveBeenCalled();
  });

  it('should check ngOnInit calls - errorUnit 3', () => {
    const unitsFacade = TestBed.inject(UnitsFacade);
    const unitsError = spyOnProperty(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
    unitsError.and.returnValue(of({ id: '2', message: '424-UnitDeleteError', type: 'delete' }) as any);
    component.unitCantDeleteModal = undefined;
    component.ngOnInit();
    expect(component.allUnitRows[1].pendingDelete).toBeFalsy();
  });

  it('should check ngOnInit calls - errorUnit 4', () => {
    const unitsFacade = TestBed.inject(UnitsFacade);
    const unitsError = spyOnProperty(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
    unitsError.and.returnValue(of({ id: '2', message: 'UnitDeleteError', type: 'delete' }) as any);
    component.allUnitRows[1].pendingDelete = true;
    component.ngOnInit();
    expect(component.allUnitRows[1].pendingDelete).toBeFalsy();
  });

  it('should check ngOnInit calls - errorUnit 5', () => {
    const unitsFacade = TestBed.inject(UnitsFacade);
    const unitsError = spyOnProperty(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
    unitsError.and.returnValue(of({ id: '2', message: 'UnitRestoreError', type: 'restore' }) as any);
    component.allUnitRows[1].pendingRestore = true;
    component.ngOnInit();
    expect(component.allUnitRows[1].pendingRestore).toBeFalsy();
    expect(component.allUnitRows[1].unit.isDeleted).toBeTruthy();
  });

  it('should check ngOnInit calls - errorUnit 6', () => {
    const unitsFacade = TestBed.inject(UnitsFacade);
    const unitsError = spyOnProperty(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
    unitsError.and.returnValue(of({ id: '2', message: 'UnitRestoreError', type: 'restore' }) as any);
    spyOn(unitsFacade, 'clearUnitsError');
    component.ngOnInit();
    expect(unitsFacade.clearUnitsError).toHaveBeenCalled();
  });

  it('should check ngOnInit calls - errorUnit 7', () => {
    const unitsFacade = TestBed.inject(UnitsFacade);
    const unitsError = spyOnProperty(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
    unitsError.and.returnValue(of({ id: '102', message: 'UnitRestoreError', type: 'restore' }) as any);
    spyOn(unitsFacade, 'clearUnitsError');
    component.ngOnInit();
    expect(unitsFacade.clearUnitsError).toHaveBeenCalled();
  });

  it('should check ngOnInit calls - errorUnit 8', () => {
    const unitsFacade = TestBed.inject(UnitsFacade);
    const unitsError = spyOnProperty(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
    unitsError.and.returnValue(of({ id: '2', message: 'UnitRestoreError', type: 'create' }) as any);
    spyOn(unitsFacade, 'clearUnitsError');
    component.ngOnInit();
    expect(unitsFacade.clearUnitsError).toHaveBeenCalled();
  });

  it('should check ngOnInit calls - errorUnit 9', () => {
    const unitsFacade = TestBed.inject(UnitsFacade);
    const unitsError = spyOnProperty(unitsFacade, 'unitOfMeasureAndMetadataError$', 'get');
    unitsError.and.returnValue(of({ id: '2', message: undefined, type: 'create' }) as any);
    spyOn(unitsFacade, 'clearUnitsError');
    component.ngOnInit();
    expect(unitsFacade.clearUnitsError).toHaveBeenCalled();
  });

  //createdId$ not used
  // it('should check ngOnInit calls - createUnit 1', () => {
  //   const unitsFacade = TestBed.inject(UnitsFacade);
  //   const snackbarService = TestBed.inject(SnackbarService);
  //   const createdUnit = spyOnProperty(unitsFacade, 'createdId$', 'get');
  //   spyOn(snackbarService, 'show');
  //   createdUnit.and.returnValue(of('2'));
  //   component.ngOnInit();
  //   // TODO: Expectation
  //   // expect(snackbarService.show).toHaveBeenCalledWith('units', SnackbarEntryMessageType.Success, component.getElementText('units.addSuccess'), SnackbarEntryActionType.None);
  // });

  it('should check ngOnInit calls - createUnit 2', () => {
    const unitsFacade = TestBed.inject(UnitsFacade);
    const createdUnit = spyOnProperty(unitsFacade, 'createdId$', 'get');
    createdUnit.and.returnValue(of('102') as any);
    spyOn(unitsFacade, 'clearCreatedUnit');
    component.ngOnInit();
    expect(unitsFacade.clearCreatedUnit).toHaveBeenCalled();
  });

  it('should check ngOnInit calls - restoreUnit 1', () => {
    const unitsFacade = TestBed.inject(UnitsFacade);
    const restoredUnit = spyOnProperty(unitsFacade, 'restoredUnit$', 'get');
    component.allUnitRows[1].pendingRestore = true;
    restoredUnit.and.returnValue(of('2') as any);
    component.ngOnInit();
    expect(component.allUnitRows[1].pendingRestore).toBeFalsy();
  });

  it('should check ngOnInit calls - restoreUnit 2', () => {
    const unitsFacade = TestBed.inject(UnitsFacade);
    const restoredUnit = spyOnProperty(unitsFacade, 'restoredUnit$', 'get');
    restoredUnit.and.returnValue(of('102') as any);
    spyOn(unitsFacade, 'clearRestoredUnit');
    component.ngOnInit();
    expect(unitsFacade.clearRestoredUnit).toHaveBeenCalled();
  });

  it('should check ngOnInit calls - unitOfMeasureAndMetadataLoaded', () => {
    const unitsFacade = TestBed.inject(UnitsFacade);
    const unitOfMeasureAndMetadataLoaded = spyOnProperty(unitsFacade, 'unitOfMeasureAndMetadataLoaded$', 'get');
    component.unitsLoaded = false;
    unitOfMeasureAndMetadataLoaded.and.returnValue(of(false) as any);
    component.ngOnInit();
    expect(component.unitsLoaded).toBeFalsy();
  });
//*/
  it('should check new row delete', () => {
    component.onNewRowDelete(allUnits[1]);
    expect(component.allUnitRows.length).toBe(7);
    expect(component.allUnitRows.find(unit => unit.unit.id === '2')).toBeUndefined();
  });

  it('should check unit cant delete ok click', () => {
    const unit = component.allUnitRows[0];
    component.allUnitRows = [component.allUnitRows[0]];
    spyOn(unit, 'setFocusOnErrorElement');
    component.unitCantDeleteOkClick();
    expect(unit.setFocusOnErrorElement).not.toHaveBeenCalled();
    unit.codeLogic.errorCode = 'errorCode';
    component.unitCantDeleteOkClick();
    expect(unit.setFocusOnErrorElement).toHaveBeenCalled();
  });

  it('should check undo delete', () => {
    const unitsFacade = TestBed.inject(UnitsFacade);
    spyOn(unitsFacade, 'restoreUnit');
    component.onUndoDelete(undefined);
    expect(unitsFacade.restoreUnit).not.toHaveBeenCalled();
  });

  it('should check add unit 1', () => {
    component.allUnitRows = [];
    component.addUnit();
    expect(component.allUnitRows.length).toBe(1);
    expect(component.hasUnitError).toBeTruthy();
    component.addUnit();
    expect(component.allUnitRows.length).toBe(1);
  });

  it('should check add unit 2', () => {
    component.allUnitRows = [component.allUnitRows[2]];
    component.addUnit();
    expect(component.allUnitRows.length).toBe(2);
    expect(component.allUnitRows[1].unitType.id).toBe('2');
    expect(component.allUnitRows[1].unitSystem.id).toBe('3');
    expect(component.allUnitRows[1].defaultConversionUnitCode).toBeUndefined();
    expect(component.allUnitRows[1].targetUnitID).toBe(component.allUnitRows[0].unit.id);
  });

  it('should check add unit - mock editing unit row to check focus', () => {
    component.allUnitRows = [];
    const newUnit = allUnits[0];
    newUnit.unit.id = undefined;
    newUnit.unitInput = new TextInputComponent({ detectChanges: () => {} } as ChangeDetectorRef);
    const fromUnitVM = spyOn(EditingUnitRow, 'fromUnitVM');
    fromUnitVM.and.returnValue(newUnit as any);
    component.addUnit();
    expect(component.allUnitRows.length).toBe(1);
  });

  //Some weirdness happening not calling both function in setTimeout. So i seperated it.
  it('should check add unit- mock editing unit row to check scrollIntoView', () => {
    component.allUnitRows = [];
    const newUnit = allUnits[0];
    newUnit.unit.id = undefined;
    newUnit.divUnitRow = document.createElement('div');
    const fromUnitVM = spyOn(EditingUnitRow, 'fromUnitVM');
    fromUnitVM.and.returnValue(newUnit as any);
    component.addUnit();
    expect(component.allUnitRows.length).toBe(1);
  });

  it('should check setup units', () => {
    component.setUpUnits([]);
    expect(component.allUnitRows.length).toBe(0);
    component.allUnitRows = [allUnits[0]];
    component.setUpUnits([allUnitDtos[1]]);
    expect(component.allUnitRows.length).toBe(1);
    expect(component.allUnitRows[0].unit.id).toBe('2');
    component.setUpUnits([allUnitDtos[1]]);
    component.allUnitRows[0].codeLogic.errorCode = 'errorCode';
    spyOn(component.allUnitRows[0], 'applyVMChanges');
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

  it('should check setup units - with lastfocuselement', () => {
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

  it('should check setup units 3 - new unit without focus element', () => {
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

  it('should cover showSpaceOnNewRowError',()=>{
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

  it('should onSearchGo', () => {
    component.allUnitRows = allUnits; 
    component.searchState.searchInputText = "acre";
    component.onSearchGo();
    expect(component.columnHeadersLogic.rows.length).toBe(1);
  });

  it('should onSearchClear', () => {
    component.allUnitRows = allUnits; 
    component.searchState.searchInputText = "acre";
    component.onSearchClear();
    expect(component.columnHeadersLogic.rows.length).toBe(component.allUnitRows.length);
  });  

  it('should resortedRows', () => {
    component.columnHeadersLogic.rows = allUnits; 
    component.displayedUnitRows = [];
    component.resortedRows();
    expect(component.displayedUnitRows.length).toBe(component.allUnitRows.length);
  });  

});
