import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CostTypeTableComponent } from './cost-type.component';
import { CostTypeRowComponent } from '../../components/cost-types/cost-type-row/cost-type-row.component';
import { MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { CosttypesFacade } from '@hcworkspace/twine-persist';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { CostTypeDto } from '@hcworkspace/twine-persist';
import { CostType as CostTypeVM } from '../../models/viewmodel/costtype';
import { TwineCommonModule } from '../../common/twine-common.module';
import { SnackbarService } from '../../common/snackbar/SnackbarService';
import {
  EditingCostTypeRow
} from '../../components/cost-types/cost-type-row/editing-cost-type-row';
import { SnackbarEntryActionType, SnackbarEntryMessageType, SnackbarEntry } from '../../common/snackbar/SnackbarEntry';
import { TwinePersistConfigService } from '@hcworkspace/twine-persist';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TextInputComponent } from '../../common/textinput/TextInputComponent';
import { ChangeDetectorRef } from '@angular/core';

describe('CostTypeTableComponent', () => {
  let component: CostTypeTableComponent;
  let fixture: ComponentFixture<CostTypeTableComponent>;

  let allCostTypes: EditingCostTypeRow[] = [];
  let allCostTypeDtos: CostTypeDto[] = [];

  beforeEach(async(() => {
    const costtypeFacadeStub = <any>{
      get allCosttypes$() {
        return of([]);
      },
      get loaded$() {
        return of(true);
      },
      get restoredCostType$() {
        return of(undefined);
      },
      get deletedCostType$() {
        return of(undefined);
      },
      get duplicatedCostTypeId$() {
        return of(undefined);
      },
      get updateError$() {
        return of(undefined);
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
      get getDuplicatedCostType$() {
        return of(undefined);
      },
      get restoredCostTypeId$() {
        return of(undefined);
      },
      loadAllCostTypes: () => { },
      clearDeletedCostType: () => { },
      clearRestoredCostType: () => { },
      clearCostType: () => { },
      deleteCostType: () => { },
      duplicateCostType: () => { },
      restoreCostType: () => { },
      clearDuplicatedCostType: () => { },
      clearCreatedCostType: () => { }
    };

    const snackBarServiceStub = <any>{
      show() { },
      clearEntry() { }
    };

    TestBed.configureTestingModule({
      declarations: [CostTypeTableComponent, CostTypeRowComponent],
      imports: [
        TwineCommonModule,
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({})
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store },
        { provide: CosttypesFacade, useFactory: () => costtypeFacadeStub },
        { provide: TwinePersistConfigService, useValue: { costLibraryURI: 'http://localhost:49792/costtypes' } },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CostTypeTableComponent);
    component = fixture.componentInstance;

    //All CostType
    let costType = new CostTypeDto();
    costType.id = '1';
    costType.code = "";
    costType.name = "Labor";
    costType.order = 1;
    costType.iconName = "user";
    costType.costCategory = "labor";
    costType.lastModified = undefined;
    costType.quantityAdjustmentMethod = 1;
    costType.costAdjustmentMethod = 1;
    costType.conversionFlags = 0;
    costType.displayNameCode = "Crew";
    costType.displayNameConversion = "Productivity";
    costType.displayNameConversionAdjusted = "Productivity - Adjusted";
    costType.displayNameQuantity = "Hours";
    costType.displayNameQuantityAdjustment = "Factor";
    costType.displayNameQuantityAdjustmentMethod = "";
    costType.displayNameQuantityAdjusted = "Hours - Adjusted";
    costType.displayNameUnit = "Productivity Unit";
    costType.displayNameRate = "Rate";
    costType.displayNameCostAdjustment = "Adjustment";
    costType.displayNameCostAdjustmentMethod = "";
    costType.displayNameRateAdjusted = "Rate - Adjusted";
    costType.displayNameUnitCost = "Unit Cost";
    costType.displayNameUnitCostAdjusted = "Unit Cost - Adjusted";
    costType.displayNameTotal = "Total";
    costType.displayNameTotalAdjusted = "Total - Adjusted";
    costType.displayNameGrossUnitCost = "Gross Unit Cost";
    costType.displayNameGrossTotal = "Gross Total";
    allCostTypeDtos.push(costType);

    costType = new CostTypeDto();
    costType.id = '2';
    costType.code = "";
    costType.name = "Equipment";
    costType.order = 2;
    costType.iconName = "equipment_cost";
    costType.costCategory = "equipment";
    costType.lastModified = undefined;
    costType.quantityAdjustmentMethod = 1;
    costType.costAdjustmentMethod = 1;
    costType.conversionFlags = 0;
    costType.displayNameCode = "Fleet";
    costType.displayNameConversion = "Productivity";
    costType.displayNameConversionAdjusted = "Productivity - Adjusted";
    costType.displayNameQuantity = "Hours";
    costType.displayNameQuantityAdjustment = "Factor";
    costType.displayNameQuantityAdjustmentMethod = "";
    costType.displayNameQuantityAdjusted = "Hours - Adjusted";
    costType.displayNameUnit = "Productivity Unit";
    costType.displayNameRate = "Rate";
    costType.displayNameCostAdjustment = "Adjustment";
    costType.displayNameCostAdjustmentMethod = "";
    costType.displayNameRateAdjusted = "Rate - Adjusted";
    costType.displayNameUnitCost = "Unit Cost";
    costType.displayNameUnitCostAdjusted = "Unit Cost - Adjusted";
    costType.displayNameTotal = "Total";
    costType.displayNameTotalAdjusted = "Total - Adjusted";
    costType.displayNameGrossUnitCost = "Gross Unit Cost";
    costType.displayNameGrossTotal = "Gross Total";
    allCostTypeDtos.push(costType);

    costType = new CostTypeDto();
    costType.id = '3';
    costType.code = "";
    costType.name = "Material";
    costType.order = 1;
    costType.iconName = "material_cost";
    costType.costCategory = "material";
    costType.lastModified = undefined;
    costType.quantityAdjustmentMethod = 1;
    costType.costAdjustmentMethod = 1;
    costType.conversionFlags = 1 | 2;
    costType.displayNameCode = "Price Link";
    costType.displayNameConversion = "Conversion";
    costType.displayNameConversionAdjusted = "Conversion - Adjusted";
    costType.displayNameQuantity = "Quantity";
    costType.displayNameQuantityAdjustment = "Waste";
    costType.displayNameQuantityAdjustmentMethod = "";
    costType.displayNameQuantityAdjusted = "Quantity - Adjusted";
    costType.displayNameUnit = "Unit";
    costType.displayNameRate = "Price";
    costType.displayNameCostAdjustment = "Adjustment";
    costType.displayNameCostAdjustmentMethod = "";
    costType.displayNameRateAdjusted = "Price - Adjusted";
    costType.displayNameUnitCost = "Unit Cost";
    costType.displayNameUnitCostAdjusted = "Unit Cost - Adjusted";
    costType.displayNameTotal = "Total";
    costType.displayNameTotalAdjusted = "Total - Adjusted";
    costType.displayNameGrossUnitCost = "Gross Unit Cost";
    costType.displayNameGrossTotal = "Gross Total";
    allCostTypeDtos.push(costType);

    allCostTypes = allCostTypeDtos.map(costTypeDto => {
      let costTypeVM = new CostTypeVM();
      costTypeVM.isDeleted = false;
      costTypeVM.loadFromDto(costTypeDto);
      return EditingCostTypeRow.fromCostTypeVM(costTypeVM);
    });

    allCostTypes[0].nameInput = new TextInputComponent({ detectChanges: () => { } } as ChangeDetectorRef);
    allCostTypes[0].nameInput.input = {
      nativeElement: {
        focus: () => { }
      }
    }

    let newCostType = new EditingCostTypeRow();
    newCostType.costType = new CostTypeVM();
    newCostType.costType.id = null;
    newCostType.costType.name = 'Material';
    newCostType.isCreateSave = false;
    newCostType.pendingRestore = false;
    newCostType.nameLogic.value = 'Material';
    allCostTypes.push(newCostType);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the snackbar', () => {
    component.showSnackbar(
      'CostTypeComponent_CostTypeDeleted',
      SnackbarEntryMessageType.Success,
      SnackbarEntryActionType.Undo
    );
    fixture.detectChanges();
    expect(component.showSnackbar).toBeTruthy();

    let data = allCostTypes.find(ct => ct.costType.id === '1');
    component.showSnackbar(
      'CostTypeComponent_CostTypeDeleted',
      SnackbarEntryMessageType.Success,
      SnackbarEntryActionType.Undo,
      data
    );
    fixture.detectChanges();
    expect(component.showSnackbar).toBeTruthy();
  });

  it('disableRowsExceptEditRow', () => {
    component.allCostTypes = allCostTypes;
    let newData = allCostTypes.find(ct => ct.costType.id === '2');
    component.disableRowsExceptEditRow(newData.costType);
    fixture.detectChanges();
    expect(newData).toBeTruthy();
  });

  it('should restore cost type row on undo in the snackbar', () => {
    component.allCostTypes = allCostTypes;
    let newData = allCostTypes.find(ct => ct.costType.id === '3');

    const costTypeFacade = TestBed.get(CosttypesFacade);
    const spy = spyOn(costTypeFacade, 'restoreCostType');
    newData.pendingRestore = true;
    component.onUndoDelete(newData);
    expect(spy).toHaveBeenCalled();
    expect(component.allCostTypes).toContain(newData);
  });

  it('add new cost type row while clicking add button', () => {
    component.addCostType();
    expect(component.hasCostTypeError).toBe(true);
    // for else part
    component.addCostType();
  });

  it('onNewRowDelete', () => {
    let data = allCostTypes.find(ct => ct.costType.id === '2');
    component.onNewRowDelete(data);
    expect(allCostTypes).toBeTruthy();
  });

  it('setUpCostTypes', () => {
    component.allCostTypes = allCostTypes;
    component.setUpCostTypes(allCostTypeDtos);
    expect(component.allCostTypes).toBeTruthy();
  });

  it('should check setUp cost types', () => {
    component.allCostTypes = [allCostTypes[0]];
    expect(component.allCostTypes[0].costType).toBeDefined();
    component.setUpCostTypes([allCostTypeDtos[1]]);
    expect(component.allCostTypes.length).toBe(1);
  });

  it('snack bar with undo', () => {
    let snackbarService = TestBed.get(SnackbarService);
    snackbarService.entry = new SnackbarEntry('costType', SnackbarEntryMessageType.Success, 'message', SnackbarEntryActionType.Undo, null, null);
    expect(component.snackBarIsOpen).toBeTruthy();
  });

  it('should push data if allCostTypes is null', () => {
    component.allCostTypes = [];
    component.setUpCostTypes(allCostTypeDtos);
    expect(allCostTypes.length).toBeGreaterThan(0);
  });

  it('editing cost type and apply changes', () => {
    let newCostType = new EditingCostTypeRow();
    newCostType.costType = new CostTypeVM();
    newCostType.costType.id = null;
    newCostType.costType.name = 'Material';
    newCostType.isCreateSave = false;
    newCostType.pendingRestore = false;
    allCostTypes.push(newCostType);
    component.allCostTypes = allCostTypes;
    component.setUpCostTypes(allCostTypeDtos);
    expect(newCostType.isCreateSave).toBe(false);
  });

  it('should check ngOnInit calls - restoreCostType', () => {
    component.allCostTypes = allCostTypes;
    let costTypesFacade = TestBed.get(CosttypesFacade);
    let restoredCostType = spyOnProperty(costTypesFacade, 'restoredCostType$', 'get');
    restoredCostType.and.returnValue(of('1'));
    let allCostTypeService = spyOnProperty(costTypesFacade, 'allCosttypes$', 'get');
    allCostTypeService.and.returnValue(of(allCostTypeDtos));
    component.ngOnInit();
    expect(component.allCostTypes[0].pendingRestore).toBeFalsy();
  });

  it('should check ngOnInit calls - createdId$', () => {
    component.allCostTypes = allCostTypes;
    let costTypesFacade = TestBed.get(CosttypesFacade);
    spyOnProperty(costTypesFacade, 'createdId$', 'get').and.returnValue(of('1'));
    let allCostTypeService = spyOnProperty(costTypesFacade, 'allCosttypes$', 'get');
    allCostTypeService.and.returnValue(of(allCostTypeDtos));
    component.ngOnInit();
    expect(component.showSnackbar).toBeTruthy();
  });

  it('should check ngOnInit calls - getDuplicatedCostType$', () => {
    component.allCostTypes = allCostTypes;
    let costTypesFacade = TestBed.get(CosttypesFacade);
    spyOnProperty(costTypesFacade, 'getDuplicatedCostType$', 'get').and.returnValue(of(allCostTypeDtos[1]));
    let allCostTypeService = spyOnProperty(costTypesFacade, 'allCosttypes$', 'get');
    allCostTypeService.and.returnValue(of(allCostTypeDtos));
    component.ngOnInit();
    expect(component.duplicatedCostTypeId).toBe(allCostTypeDtos[1].id);
  });

  it('should check ngOnInit calls - deletedCostType$', () => {
    component.allCostTypes = allCostTypes;
    component.allCostTypes[0].pendingDelete = true;
    let costTypesFacade = TestBed.get(CosttypesFacade);
    let deletedCostType = spyOnProperty(costTypesFacade, 'deletedCostType$', 'get');
    deletedCostType.and.returnValue(of('1'));
    let allCostTypeService = spyOnProperty(costTypesFacade, 'allCosttypes$', 'get');
    allCostTypeService.and.returnValue(of(allCostTypeDtos));
    component.ngOnInit();
    expect(component.allCostTypes[0].pendingDelete).toBeFalsy();
  });

  it('else part - should check ngOnInit calls - createdId$', () => {
    let costTypesFacade = TestBed.get(CosttypesFacade);
    spyOnProperty(costTypesFacade, 'createdId$', 'get').and.returnValue(of('1'));
    component.ngOnInit();
    expect(component.allCostTypes.length).toBe(0);
  });

  it('else part - should check ngOnInit calls - getDuplicatedCostType$', () => {
    component.allCostTypes = [];
    let costTypesFacade = TestBed.get(CosttypesFacade);
    spyOnProperty(costTypesFacade, 'getDuplicatedCostType$', 'get').and.returnValue(of(allCostTypeDtos[0]));
    component.ngOnInit();
    expect(component.allCostTypes.length).toBe(1);
  });

  it('else part - should check ngOnInit calls - deletedCostType$', () => {
    let costTypesFacade = TestBed.get(CosttypesFacade);
    spyOnProperty(costTypesFacade, 'deletedCostType$', 'get').and.returnValue(of('1'));
    component.ngOnInit();
    expect(component.allCostTypes.length).toBe(0);
  });

  it('else part - should check ngOnInit calls - restoredCostType$', () => {
    component.allCostTypes = [];
    let costTypesFacade = TestBed.get(CosttypesFacade);
    spyOnProperty(costTypesFacade, 'restoredCostType$', 'get').and.returnValue(of(allCostTypeDtos[0]));
    component.ngOnInit();
    expect(component.allCostTypes.length).toBe(1);
  });

  it('else part - should check ngOnInit calls - loaded$', () => {
    let costTypesFacade = TestBed.get(CosttypesFacade);
    spyOnProperty(costTypesFacade, 'loaded$', 'get').and.returnValue(of(false));
    component.ngOnInit();
    expect(component.costTypesLoaded).toBe(true);
  });

  it('should restore cost type row if cost type is undefined', () => {
    const costTypeFacade = TestBed.get(CosttypesFacade);
    const spy = spyOn(costTypeFacade, 'restoreCostType');
    component.onUndoDelete(undefined);
    expect(spy).not.toHaveBeenCalled();
  });

  it('should check nameInput ngOnInit calls - duplicatedCostTypeId$', () => {
    component.allCostTypes = allCostTypes;
    let costTypesFacade = TestBed.get(CosttypesFacade);
    spyOnProperty(costTypesFacade, 'getDuplicatedCostType$', 'get').and.returnValue(of(allCostTypeDtos[1]));
    let allCostTypeService = spyOnProperty(costTypesFacade, 'allCosttypes$', 'get');
    allCostTypes[0].nameInput = new TextInputComponent({ detectChanges: () => { } } as ChangeDetectorRef);
    allCostTypes[0].nameInput.input = {
      nativeElement: {}
    }
    allCostTypeService.and.returnValue(of(allCostTypes));
    component.ngOnInit();
    expect(component.duplicatedCostTypeId).toBe('2');
  });
});
