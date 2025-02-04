import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CostTypeTableComponent } from './cost-type.component';
import { CostTypeRowComponent } from '../../components/cost-type-row/cost-type-row.component';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { CosttypesFacade } from '@hcworkspace/ecui/shared/cost-types/data-access';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { CostTypeDto, CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { CostType as CostTypeVM } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ChangeDetectorRef } from '@angular/core';
import { CostCategory, CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  SnackbarService,
  TextInputComponent,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  SnackbarEntry,
  PrimaryButtonComponent,
  BreadcrumbComponent,
  ComboTitleComponent,
  SpinnerComponent,
  BsSimpleModalComponent,
  TextInputErrorComponent,
  MoreMenuComponent,
} from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { MockComponent } from 'ng-mocks';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { EditingCostTypeRow } from '../../editing-cost-type-row';

describe('CostTypeTableComponent', () => {
  let component: CostTypeTableComponent;
  let fixture: ComponentFixture<CostTypeTableComponent>;

  let allCostTypesOverride: EditingCostTypeRow[] = [];
  let allCostTypes: EditingCostTypeRow[] = [];
  let allCostTypeDtos: CostTypeDto[] = [];

  beforeEach(async() => {
    const costTypeSerivceStub = <any>{
      add: (dto: CostTypeDto) => of(dto),
      update: () => of(undefined)
    }

    const costtypeFacadeStub = <any>{
      get allCosttypes$() {
        return of([]);
      },
      get loaded$() {
        return of(false);
      },
      get loadError$() {
        return of(undefined);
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
      
      clearCostTypeLoadError: () => {},
      editCostType: () => {},
      loadAllCostTypes: () => {},
      clearDeletedCostType: () => {},
      clearRestoredCostType: () => {},
      clearCostType: () => {},
      deleteCostType: () => {},
      duplicateCostType: () => {},
      restoreCostType: () => {},
      clearDuplicatedCostType: () => {},
      clearCreatedCostType: () => {},
    };

    const snackBarServiceStub = <any>{
      show() {},
      clearEntry() {},
    };

    const navigationFacadeStub = {
      get isSidebarExpanded$() {
        return of(true);
      },
    };

    await TestBed.configureTestingModule({
      declarations: [
        CostTypeTableComponent,
        CostTypeRowComponent,
        PrimaryButtonComponent,
        BreadcrumbComponent,
        ComboTitleComponent,
        SpinnerComponent,
        BsSimpleModalComponent,
        TextInputComponent,
        TextInputErrorComponent,
        MockComponent(MoreMenuComponent),
      ],
      imports: [
        UtilsCommonModule,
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
      ],
      providers: [
        { provide: Store },
        { provide: CosttypesFacade, useFactory: () => costtypeFacadeStub },
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:49792/costtypes' } },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
        { provide: CosttypeService, useFactory: () => costTypeSerivceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CostTypeTableComponent);
    component = fixture.componentInstance;

    allCostTypes = [];
    allCostTypesOverride = [];
    allCostTypeDtos = [];

    // tslint:disable: no-bitwise
    //All CostType
    let costType = new CostTypeDto();
    costType.id = '1';
    costType.code = '';
    costType.name = 'Labor';
    costType.order = 1;
    costType.iconName = 'user';
    costType.costCategory = 'labor';
    costType.lastModified = undefined;
    costType.quantityAdjustmentMethod = 1;
    costType.costAdjustmentMethod = 1;
    costType.conversionFlags = 0;
    costType.displayNameCode = 'Crew';
    costType.displayNameConversion = 'Productivity';
    costType.displayNameConversionAdjusted = 'Productivity - Factored';
    costType.displayNameConversionUnit = 'Productivity Unit';
    costType.displayNameQuantity = 'Hours';
    costType.displayNameQuantityAdjustment = 'Factor';
    costType.displayNameQuantityAdjustmentMethod = '';
    costType.displayNameQuantityAdjusted = 'Hours - Factored';
    costType.displayNameUnit = '';
    costType.displayNameRate = 'Rate';
    costType.displayNameCostAdjustment = 'Adjustment';
    costType.displayNameCostAdjustmentMethod = '';
    costType.displayNameRateAdjusted = 'Rate - Adjusted';
    costType.displayNameUnitCost = 'Unit Cost';
    costType.displayNameUnitCostAdjusted = 'Unit Cost - Adjusted';
    costType.displayNameTotal = 'Total';
    costType.displayNameTotalAdjusted = 'Total - Adjusted';
    costType.displayNameGrossUnitCost = 'Gross Unit Cost';
    costType.displayNameGrossTotal = 'Gross Total';
    allCostTypeDtos.push(costType);

    costType = new CostTypeDto();
    costType.id = '2';
    costType.code = '';
    costType.name = 'Equipment';
    costType.order = 2;
    costType.iconName = 'equipment_cost';
    costType.costCategory = 'equipment';
    costType.lastModified = undefined;
    costType.quantityAdjustmentMethod = 1;
    costType.costAdjustmentMethod = 1;
    costType.conversionFlags = 0;
    costType.displayNameCode = 'Piece';
    costType.displayNameConversion = 'Productivity';
    costType.displayNameConversionAdjusted = 'Productivity - Factored';
    costType.displayNameConversionUnit = 'Productivity Unit';
    costType.displayNameQuantity = 'Hours';
    costType.displayNameQuantityAdjustment = 'Factor';
    costType.displayNameQuantityAdjustmentMethod = '';
    costType.displayNameQuantityAdjusted = 'Hours - Factored';
    costType.displayNameUnit = '';
    costType.displayNameRate = 'Rate';
    costType.displayNameCostAdjustment = 'Adjustment';
    costType.displayNameCostAdjustmentMethod = '';
    costType.displayNameRateAdjusted = 'Rate - Adjusted';
    costType.displayNameUnitCost = 'Unit Cost';
    costType.displayNameUnitCostAdjusted = 'Unit Cost - Adjusted';
    costType.displayNameTotal = 'Total';
    costType.displayNameTotalAdjusted = 'Total - Adjusted';
    costType.displayNameGrossUnitCost = 'Gross Unit Cost';
    costType.displayNameGrossTotal = 'Gross Total';
    allCostTypeDtos.push(costType);

    costType = new CostTypeDto();
    costType.id = '3';
    costType.code = '';
    costType.name = 'Material';
    costType.order = 3;
    costType.iconName = 'material_cost';
    costType.costCategory = 'material';
    costType.lastModified = undefined;
    costType.quantityAdjustmentMethod = 1;
    costType.costAdjustmentMethod = 1;
    costType.conversionFlags = 1 | 2;
    costType.displayNameCode = 'Price Link';
    costType.displayNameConversion = 'Conversion';
    costType.displayNameConversionAdjusted = 'Conversion with Waste';
    costType.displayNameQuantity = 'Quantity';
    costType.displayNameQuantityAdjustment = 'Waste';
    costType.displayNameQuantityAdjustmentMethod = '';
    costType.displayNameQuantityAdjusted = 'Quantity with Waste';
    costType.displayNameUnit = 'Unit';
    costType.displayNameRate = 'Price';
    costType.displayNameCostAdjustment = 'Adjustment';
    costType.displayNameCostAdjustmentMethod = '';
    costType.displayNameRateAdjusted = 'Price - Adjusted';
    costType.displayNameUnitCost = 'Unit Cost';
    costType.displayNameUnitCostAdjusted = 'Unit Cost - Adjusted';
    costType.displayNameTotal = 'Total';
    costType.displayNameTotalAdjusted = 'Total - Adjusted';
    costType.displayNameGrossUnitCost = 'Gross Unit Cost';
    costType.displayNameGrossTotal = 'Gross Total';
    allCostTypeDtos.push(costType);

    allCostTypes = allCostTypeDtos.map((costTypeDto) => {
      const costTypeVM = new CostTypeVM();
      costTypeVM.isDeleted = false;
      costTypeVM.loadFromDto(costTypeDto);
      return EditingCostTypeRow.fromCostTypeVM(costTypeVM);
    });

    component.allCostTypes = [];
    allCostTypeDtos.forEach((dto) => {
      const costTypeVM = new CostTypeVM();
      costTypeVM.isDeleted = false;
      costTypeVM.loadFromDto(dto);
      component.allCostTypes.push(EditingCostTypeRow.fromCostTypeVM(costTypeVM));
    });
    allCostTypesOverride = component.allCostTypes;

    allCostTypes[0].nameInput = new TextInputComponent({ detectChanges: () => {} } as ChangeDetectorRef);
    allCostTypes[0].nameInput.input = {
      nativeElement: {
        focus: () => {},
      },
    };

    // const newCostType = new EditingCostTypeRow();
    // newCostType.costType = new CostTypeVM();
    // newCostType.costType.id = null;
    // newCostType.costType.name = 'Material';
    // newCostType.isCreateSave = false;
    // newCostType.pendingRestore = false;
    // newCostType.nameLogic.value = 'Material';
    // allCostTypes.push(newCostType);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('else part for saveCostTypeOrder', () => {
    component.saveCostTypeOrder = undefined;
    component.dropRow({ currentIndex: 1, previousIndex: 0 } as CdkDragDrop<any[]>);
    expect(component.allCostTypes.length).toBe(0);
  });

  it('should reorder', () => {
    let saveall = component.allCostTypes;
    component.allCostTypes = allCostTypesOverride;

    let savesave = component.saveCostTypeOrder;

    let nonDeleted = allCostTypes.filter((row) => !row.costType.isDeleted);
    component.saveCostTypeOrder(nonDeleted[0], 1);
    expect(component.allCostTypes.length).toBe(3);
    expect(nonDeleted.length).toBe(3);

    expect(component.allCostTypes[0].costType.name).toBe('Labor');
    expect(component.allCostTypes[0].costType.order).toBe(1);
    expect(component.allCostTypes[1].costType.name).toBe('Equipment');
    expect(component.allCostTypes[1].costType.order).toBe(2);
    expect(component.allCostTypes[2].costType.name).toBe('Material');
    expect(component.allCostTypes[2].costType.order).toBe(3);

    // move Labor down from top
    component.dropRow({ currentIndex: 1, previousIndex: 0 } as CdkDragDrop<any[]>);
    expect(component.allCostTypes[0].costType.name).toBe('Equipment');
    expect(component.allCostTypes[1].costType.name).toBe('Labor');
    expect(component.allCostTypes[1].costType.order).toBe(2);
    expect(component.allCostTypes[2].costType.name).toBe('Material');

    // TODO: fix these tests:

    // move Labor down to bottom
    // component.dropRow({currentIndex: 2, previousIndex: 1} as CdkDragDrop<any[]>);
    // expect(component.allCostTypes[0].costType.name).toBe("Equipment");
    // expect(component.allCostTypes[1].costType.name).toBe("Material");
    // expect(component.allCostTypes[2].costType.name).toBe("Labor");
    // expect(component.allCostTypes[2].costType.order).toBe(3);

    // move Labor up from bottom
    // component.dropRow({currentIndex: 1, previousIndex: 2} as CdkDragDrop<any[]>);
    // expect(component.allCostTypes[1].costType.order).toBe(2);

    // move Labor to top
    // component.dropRow({currentIndex: 0, previousIndex: 1} as CdkDragDrop<any[]>);
    // expect(component.allCostTypes[0].costType.order).toBe(1);

    // move Labor from top to bottom
    // component.dropRow({currentIndex: 2, previousIndex: 0} as CdkDragDrop<any[]>);
    // expect(component.allCostTypes[2].costType.order).toBe(3);

    // move Labor from bottom to top
    // component.dropRow({currentIndex: 0, previousIndex: 2} as CdkDragDrop<any[]>);
    // expect(component.allCostTypes[0].costType.order).toBe(1);

    component.allCostTypes = saveall;
    component.saveCostTypeOrder = savesave;
    component.dropRow({ currentIndex: 1, previousIndex: 1 } as CdkDragDrop<any[]>);
    expect(component.allCostTypes.length).toBe(0);
  });

  it('should show the snackbar', () => {
    component.showSnackbar(
      'CostTypeComponent_CostTypeDeleted',
      SnackbarEntryMessageType.Success,
      SnackbarEntryActionType.Undo
    );
    fixture.detectChanges();
    expect(component.showSnackbar).toBeTruthy();

    const data = allCostTypes.find((ct) => ct.costType.id === '1');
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
    const newData = allCostTypes.find((ct) => ct.costType.id === '2');
    component.disableRowsExceptEditRow(newData.costType);
    fixture.detectChanges();
    expect(newData).toBeTruthy();
  });

  it('should restore cost type row on undo in the snackbar', () => {
    component.allCostTypes = allCostTypes;
    const newData = allCostTypes.find((ct) => ct.costType.id === '3');

    const costTypeFacade = TestBed.inject(CosttypesFacade);
    const spy = spyOn(costTypeFacade, 'restoreCostType');
    newData.pendingRestore = true;
    component.onUndoDelete(newData);
    expect(spy).toHaveBeenCalled();
    expect(component.allCostTypes).toContain(newData);
  });

  it('add new cost type row while clicking add button', () => {
    component.addCostType(CostCategory.Labor);
    expect(component.hasCostTypeError).toBe(true);
    // for else part
    component.addCostType(CostCategory.Labor);
  });

  it('onNewRowDelete', () => {
    const data = allCostTypes.find((ct) => ct.costType.id === '2');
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

  it('should push data if allCostTypes is null', () => {
    component.allCostTypes = [];
    component.setUpCostTypes(allCostTypeDtos);
    expect(allCostTypes.length).toBeGreaterThan(0);
  });

  it('editing cost type and apply changes', () => {
    const newCostType = new EditingCostTypeRow();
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
    const costType = component.allCostTypes[0];
    const costTypesFacade = TestBed.inject(CosttypesFacade);
    const restoredCostType = spyOnProperty(costTypesFacade, 'restoredCostType$', 'get');
    restoredCostType.and.returnValue(of(costType) as any);
    const allCostTypeService = spyOnProperty(costTypesFacade, 'allCosttypes$', 'get');
    allCostTypeService.and.returnValue(of(allCostTypeDtos) as any);
    component.costTypeIndex = 0;
    component.ngOnInit();
    expect(component.allCostTypes[0].pendingRestore).toBeFalsy();
    expect(component.costTypeIndex).toBe(allCostTypes.indexOf(costType));
  });

  it('should check ngOnInit calls - loadError$', () => {
    component.allCostTypes = allCostTypes;
    let costType = allCostTypes[0];
    costType.costType = null;
    const costTypesFacade = TestBed.inject(CosttypesFacade);
    spyOnProperty(costTypesFacade, 'loadError$', 'get').and.returnValue(of({error: "oops", status: 404}) as any);
    component.ngOnInit();
    expect(component.costTypesLoadError ).toBe(true);
  });

  it('should check ngOnInit calls - getCreated$', () => {
    component.allCostTypes = allCostTypes;
    let costType = allCostTypes[0];
    costType.costType = null;
    const costTypesFacade = TestBed.inject(CosttypesFacade);
    spyOnProperty(costTypesFacade, 'getCreated$', 'get').and.returnValue(of(costType) as any);
    const allCostTypeService = spyOnProperty(costTypesFacade, 'allCosttypes$', 'get');
    allCostTypeService.and.returnValue(of(allCostTypeDtos) as any);
    component.ngOnInit();
    expect(component.allCostTypes.length).toBeGreaterThan(0);
  });

  it('should check ngOnInit calls - getCreated$', () => {
    component.allCostTypes = undefined;
    const costTypesFacade = TestBed.inject(CosttypesFacade);
    spyOnProperty(costTypesFacade, 'getCreated$', 'get').and.returnValue(of(allCostTypeDtos[0]) as any);
    component.ngOnInit();
    expect(component.allCostTypes).toEqual([]);
  });

  it('should check ngOnInit calls - getUpdated$', () => {
    component.allCostTypes = allCostTypes;
    const costTypesFacade = TestBed.inject(CosttypesFacade);
    spyOnProperty(costTypesFacade, 'getUpdated$', 'get').and.returnValue(of(allCostTypeDtos[0]) as any);
    const allCostTypeService = spyOnProperty(costTypesFacade, 'allCosttypes$', 'get');
    allCostTypeService.and.returnValue(of(allCostTypeDtos) as any);
    component.ngOnInit();
    expect(component.allCostTypes.length).toBeGreaterThan(0);
  });

  it('should check ngOnInit calls - getUpdated$', () => {
    component.allCostTypes = allCostTypes;
    const costTypesFacade = TestBed.inject(CosttypesFacade);
    const spy = spyOnProperty(costTypesFacade, 'getUpdated$', 'get').and.returnValue(
      of(component.allCostTypes[0]) as any
    );
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should check ngOnInit calls - createdId$', () => {
    component.allCostTypes = allCostTypes;
    const costTypesFacade = TestBed.inject(CosttypesFacade);
    spyOnProperty(costTypesFacade, 'createdId$', 'get').and.returnValue(of('1') as any);
    const allCostTypeService = spyOnProperty(costTypesFacade, 'allCosttypes$', 'get');
    allCostTypeService.and.returnValue(of(allCostTypeDtos) as any);
    component.ngOnInit();
    expect(component.showSnackbar).toBeTruthy();
  });

  xit('should check ngOnInit calls - getDuplicatedCostType$', () => {
    component.allCostTypes = allCostTypes;
    const costTypesFacade = TestBed.inject(CosttypesFacade);
    spyOnProperty(costTypesFacade, 'getDuplicatedCostType$', 'get').and.returnValue(of(allCostTypeDtos[1]) as any);
    const allCostTypeService = spyOnProperty(costTypesFacade, 'allCosttypes$', 'get');
    allCostTypeService.and.returnValue(of(allCostTypeDtos) as any);
    component.ngOnInit();
    expect(component.duplicatedCostTypeId).toBe(allCostTypeDtos[1].id);
  });

  it('should check ngOnInit calls - deletedCostType$', () => {
    component.allCostTypes = allCostTypes;
    component.allCostTypes[0].pendingDelete = true;
    const costTypesFacade = TestBed.inject(CosttypesFacade);
    const deletedCostType = spyOnProperty(costTypesFacade, 'deletedCostType$', 'get');
    deletedCostType.and.returnValue(of('1') as any);
    const costType = component.allCostTypes.find((costType) => costType.costType.id === '1');
    costType.isMoreClicked = true;
    const allCostTypeService = spyOnProperty(costTypesFacade, 'allCosttypes$', 'get');
    allCostTypeService.and.returnValue(of(allCostTypeDtos) as any);
    const spy = spyOn(component, 'showSnackbar');
    component.ngOnInit();
    expect(component.allCostTypes[0].pendingDelete).toBeFalsy();
    expect(spy).toHaveBeenCalled();
    expect(component.costTypeIndex).toBe(0);

    costType.isMoreClicked = false;
    component.ngOnInit();
    expect(component.allCostTypes[0].pendingDelete).toBeFalsy();
  });

  it('else part - should check ngOnInit calls - createdId$', () => {
    const costTypesFacade = TestBed.inject(CosttypesFacade);
    spyOnProperty(costTypesFacade, 'createdId$', 'get').and.returnValue(of('1') as any);
    component.ngOnInit();
    expect(component.allCostTypes.length).toBe(0);
  });

  xit('else part - should check ngOnInit calls - getDuplicatedCostType$', () => {
    component.allCostTypes = [];
    const costTypesFacade = TestBed.inject(CosttypesFacade);
    spyOnProperty(costTypesFacade, 'getDuplicatedCostType$', 'get').and.returnValue(of(allCostTypeDtos[0]) as any);
    component.ngOnInit();
    expect(component.allCostTypes.length).toBe(1);
  });

  it('else part - should check ngOnInit calls - deletedCostType$', () => {
    const costTypesFacade = TestBed.inject(CosttypesFacade);
    spyOnProperty(costTypesFacade, 'deletedCostType$', 'get').and.returnValue(of('1') as any);
    component.ngOnInit();
    expect(component.allCostTypes.length).toBe(0);
  });

  it('else part - should check ngOnInit calls - restoredCostType$', () => {
    component.allCostTypes = [];
    const costTypesFacade = TestBed.inject(CosttypesFacade);
    const spy = spyOnProperty(costTypesFacade, 'restoredCostType$', 'get').and.returnValue(
      of(allCostTypeDtos[0]) as any
    );
    component.ngOnInit();
    expect(component.allCostTypes.length).toBe(1);

    component.allCostTypes = [new EditingCostTypeRow()];
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('else part - should check ngOnInit calls - loaded$', () => {
    component.setUpCostTypeItem(undefined);
    const costTypesFacade = TestBed.inject(CosttypesFacade);
    spyOnProperty(costTypesFacade, 'loaded$', 'get').and.returnValue(of(false) as any);
    component.ngOnInit();
    expect(component.costTypesLoaded).toBe(true);
  });

  it('should restore cost type row if cost type is undefined', () => {
    const costTypeFacade = TestBed.inject(CosttypesFacade);
    const spy = spyOn(costTypeFacade, 'restoreCostType');
    component.onUndoDelete(undefined);
    expect(spy).not.toHaveBeenCalled();
  });

  xit('should check nameInput ngOnInit calls - duplicatedCostTypeId$', () => {
    component.allCostTypes = allCostTypes;
    const costTypesFacade = TestBed.inject(CosttypesFacade);
    spyOnProperty(costTypesFacade, 'getDuplicatedCostType$', 'get').and.returnValue(of(allCostTypeDtos[1]) as any);
    const allCostTypeService = spyOnProperty(costTypesFacade, 'allCosttypes$', 'get');
    allCostTypes[0].nameInput = new TextInputComponent({ detectChanges: () => {} } as ChangeDetectorRef);
    allCostTypes[0].nameInput.input = {
      nativeElement: {},
    };
    allCostTypeService.and.returnValue(of(allCostTypes) as any);
    component.ngOnInit();
    expect(component.duplicatedCostTypeId).toBe('2');
  });

  it('should cover showSpaceOnNewRowError', () => {
    component.showSpace = false;
    component.allCostTypes = allCostTypes;
    component.allCostTypes[component.allCostTypes.length - 1].divCostTypeRow = undefined;
    component.showSpaceOnNewRowError(true);
    expect(component.showSpace).toBeTruthy();

    component.showSpace = false;
    component.allCostTypes[component.allCostTypes.length - 1].divCostTypeRow = {} as HTMLElement;
    component.showSpaceOnNewRowError(true);
    expect(component.showSpace).toBeTruthy();
  });
  it('should cover else part for showSpaceOnNewRowError', () => {
    component.showSpaceOnNewRowError(false);
    expect(component.showSpace).toBeFalsy();
  });

  it('on draging a row item, the preview width should be appropriate', () => {
    const elem = document.createElement('div');
    document.querySelector = jasmine.createSpy('cdk-elemspy').and.returnValue(elem);
    component.isLeftMenuExpand = false;
    component.cdkDragStarted(null);
    expect(elem.classList.contains('side-panel-collapse')).toBeTruthy();

    component.isLeftMenuExpand = true;
    component.cdkDragStarted(null);
    expect(elem.classList.contains('side-panel-open')).toBeTruthy();
  });

  it('onDuplicate', () => {
    spyOnProperty(TestBed.inject(CosttypesFacade), 'allCosttypes$', 'get').and.returnValue(of(allCostTypes) as any);
    component.ngOnInit();

    component.onDuplicate(component.allCostTypes[0].costType.id);
    expect(component.allCostTypes.length).toBe(allCostTypes.length + 1);
    expect(component.allCostTypes[allCostTypes.length].costType.name != component.allCostTypes[0].costType.name).toBeTrue();
  });
});
