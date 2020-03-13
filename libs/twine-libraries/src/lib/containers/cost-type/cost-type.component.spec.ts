import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CostTypeTableComponent } from './cost-type.component';
import { CostTypeRowComponent } from '../../components/cost-types/cost-type-row/cost-type-row.component';
import { MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { TestHelper } from '../../../test/TestHelper';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { CosttypesFacade, CosttypesettingsFacade } from '@hcworkspace/twine-persist';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { CostTypeDto } from '../../../../../../apps/twineui/src/app/dto/costtype';
import { CostTypeVM as CostType, CostTypeVM } from '../../../../../../apps/twineui/src/app/viewModel/costtype';
import { TwineCommonModule } from '../../common/twine-common.module';
import { SnackbarService } from '../../common/snackbar/SnackbarService';
import {
  NonCostTypesDeletedPipe,
  EditingCostTypeRow
} from '../../components/cost-types/cost-type-row/editing-cost-type-row';
import { SnackbarEntry, SnackbarEntryActionType, SnackbarEntryMessageType } from '../../common/snackbar/SnackbarEntry';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { Router } from '@angular/router';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('CostTypeTableComponent', () => {
  let component: CostTypeTableComponent;
  let fixture: ComponentFixture<CostTypeTableComponent>;

  let allCostTypes: EditingCostTypeRow[] = [];
  let allCostTypeDtos: CostTypeDto[] = [];

  //All CostType
  let costType = new CostTypeDto();
  (costType.id = '1'),
    (costType.code = ''),
    (costType.name = 'Labor'),
    (costType.order = 1),
    (costType.iconName = 'user'),
    (costType.lastModified = undefined),
    (costType.quantityAdjustmentMethod = 1),
    (costType.costAdjustmentMethod = 1),
    (costType.conversionFlags = 0),
    (costType.displayNameCode = 'Crew'),
    (costType.displayNameConversion = 'Productivity'),
    (costType.displayNameConversionAdjusted = 'Productivity - Adjusted'),
    (costType.displayNameQuantity = 'Hours'),
    (costType.displayNameQuantityAdjustment = 'Factor'),
    (costType.displayNameQuantityAdjustmentMethod = ''),
    (costType.displayNameQuantityAdjusted = 'Hours - Adjusted'),
    (costType.displayNameUnit = 'Productivity Unit'),
    (costType.displayNameRate = 'Rate'),
    (costType.displayNameCostAdjustment = 'Adjustment'),
    (costType.displayNameCostAdjustmentMethod = ''),
    (costType.displayNameRateAdjusted = 'Rate - Adjusted'),
    (costType.displayNameUnitCost = 'Unit Cost'),
    (costType.displayNameUnitCostAdjusted = 'Unit Cost - Adjusted'),
    (costType.displayNameTotal = 'Total'),
    (costType.displayNameTotalAdjusted = 'Total - Adjusted'),
    (costType.displayNameGrossUnitCost = 'Gross Unit Cost'),
    (costType.displayNameGrossTotal = 'Gross Total'),
    allCostTypeDtos.push(costType);

  costType = new CostTypeDto();
  (costType.id = '2'),
    (costType.code = ''),
    (costType.name = 'Equipment'),
    (costType.order = 2),
    (costType.iconName = 'equipment_cost'),
    (costType.lastModified = undefined),
    (costType.quantityAdjustmentMethod = 1),
    (costType.costAdjustmentMethod = 1),
    (costType.conversionFlags = 0),
    (costType.displayNameCode = 'Fleet'),
    (costType.displayNameConversion = 'Productivity'),
    (costType.displayNameConversionAdjusted = 'Productivity - Adjusted'),
    (costType.displayNameQuantity = 'Hours'),
    (costType.displayNameQuantityAdjustment = 'Factor'),
    (costType.displayNameQuantityAdjustmentMethod = ''),
    (costType.displayNameQuantityAdjusted = 'Hours - Adjusted'),
    (costType.displayNameUnit = 'Productivity Unit'),
    (costType.displayNameRate = 'Rate'),
    (costType.displayNameCostAdjustment = 'Adjustment'),
    (costType.displayNameCostAdjustmentMethod = ''),
    (costType.displayNameRateAdjusted = 'Rate - Adjusted'),
    (costType.displayNameUnitCost = 'Unit Cost'),
    (costType.displayNameUnitCostAdjusted = 'Unit Cost - Adjusted'),
    (costType.displayNameTotal = 'Total'),
    (costType.displayNameTotalAdjusted = 'Total - Adjusted'),
    (costType.displayNameGrossUnitCost = 'Gross Unit Cost'),
    (costType.displayNameGrossTotal = 'Gross Total'),
    allCostTypeDtos.push(costType);

  costType = new CostTypeDto();
  (costType.id = '3'),
    (costType.code = ''),
    (costType.name = 'Material'),
    (costType.order = 1),
    (costType.iconName = 'material_cost'),
    (costType.lastModified = undefined),
    (costType.quantityAdjustmentMethod = 1),
    (costType.costAdjustmentMethod = 1),
    (costType.conversionFlags = 1 | 2),
    (costType.displayNameCode = 'Price Link'),
    (costType.displayNameConversion = 'Conversion'),
    (costType.displayNameConversionAdjusted = 'Conversion - Adjusted'),
    (costType.displayNameQuantity = 'Quantity'),
    (costType.displayNameQuantityAdjustment = 'Waste'),
    (costType.displayNameQuantityAdjustmentMethod = ''),
    (costType.displayNameQuantityAdjusted = 'Quantity - Adjusted'),
    (costType.displayNameUnit = 'Unit'),
    (costType.displayNameRate = 'Price'),
    (costType.displayNameCostAdjustment = 'Adjustment'),
    (costType.displayNameCostAdjustmentMethod = ''),
    (costType.displayNameRateAdjusted = 'Price - Adjusted'),
    (costType.displayNameUnitCost = 'Unit Cost'),
    (costType.displayNameUnitCostAdjusted = 'Unit Cost - Adjusted'),
    (costType.displayNameTotal = 'Total'),
    (costType.displayNameTotalAdjusted = 'Total - Adjusted'),
    (costType.displayNameGrossUnitCost = 'Gross Unit Cost'),
    (costType.displayNameGrossTotal = 'Gross Total'),
    allCostTypeDtos.push(costType);

  allCostTypes = allCostTypeDtos.map(costTypeDto => {
    let costTypeVM = new CostTypeVM();
    costTypeVM.isDeleted = false;
    costTypeVM.loadFromDto(costTypeDto);
    return EditingCostTypeRow.fromCostTypeVM(costTypeVM);
  });

  let newCostType = new EditingCostTypeRow();
  newCostType.costType = new CostTypeVM();
  newCostType.costType.id = '3';
  newCostType.costType.name = 'Material';
  newCostType.isCreateSave = false;
  newCostType.pendingRestore = false;
  allCostTypes.push(newCostType);

  beforeEach(async(() => {
    const costtypeFacadeStub = <any>{
      get allCosttypes$() {
        return of([]);
      },
      get loaded$() {
        return of([]);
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
      loadAllCostTypes() {},
      clearDeletedCostType() {},
      clearRestoredCostType() {},
      clearCostType() {},
      deleteCostType: (id: string) => {},
      duplicateCostType: (costType: CostTypeDto) => {},
      restoreCostType: () => {},
      clearDuplicatedCostType: () => {},
      clearCreatedCostType: () => {}
    };

    const snackBarServiceStub = <any>{
      show() {},
      clearEntry() {}
    };

    TestBed.configureTestingModule({
      declarations: [CostTypeTableComponent, CostTypeRowComponent, NonCostTypesDeletedPipe],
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
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: Store },
        { provide: CosttypesFacade, useFactory: () => costtypeFacadeStub },
        { provide: TwinePersistConfigService, useValue: { costLibraryURI: 'http://localhost:49792/costtypes' } },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        { provide: CosttypesettingsFacade }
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

    let newCostType = new EditingCostTypeRow();
    newCostType.costType = new CostTypeVM();
    newCostType.costType.id = '3';
    newCostType.costType.name = 'Material';
    newCostType.isCreateSave = false;
    newCostType.pendingRestore = false;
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
    expect(component.hasCostTypeError).toBeTruthy();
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
});
