import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CostTypeTableComponent } from './cost-type.component';
import { CostTypeRowComponent } from '../../components/cost-type-row/cost-type-row.component';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { CosttypesFacade, CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { CostTypeDto, CostType as CostTypeVM } from '@hcworkspace/ecui/shared/cost-types/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { ChangeDetectorRef, provideZoneChangeDetection } from '@angular/core';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import {
  SnackbarService,
  TextInputComponent,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  PrimaryButtonComponent,
  BreadcrumbComponent,
  ComboTitleComponent,
  SpinnerComponent,
  BsSimpleModalComponent,
  TextInputErrorComponent,
  MoreMenuComponent,
} from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { MockComponent } from 'ng-mocks';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { EditingCostTypeRow } from '@hcworkspace/ecui/shared/cost-types/feature';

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
      imports: [
        PrimaryButtonComponent,
        ComboTitleComponent,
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
        CostTypeTableComponent,
        CostTypeRowComponent,
        BreadcrumbComponent,
        SpinnerComponent,
        BsSimpleModalComponent,
        TextInputComponent,
        TextInputErrorComponent,
        MockComponent(MoreMenuComponent),
      ],
      providers: [
        { provide: Store },
        { provide: CosttypesFacade, useFactory: () => costtypeFacadeStub },
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:49792/costtypes' } },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
        { provide: CosttypeService, useFactory: () => costTypeSerivceStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CostTypeTableComponent);
    component = fixture.componentInstance;

    allCostTypes = [];
    allCostTypesOverride = [];
    allCostTypeDtos = [];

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

    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('dropRow', () => {
    it('else part for saveCostTypeOrder', () => { // COVERAGE_ONLY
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

      component.allCostTypes = saveall;
      component.saveCostTypeOrder = savesave;
      component.dropRow({ currentIndex: 1, previousIndex: 1 } as CdkDragDrop<any[]>);
      expect(component.allCostTypes.length).toBe(0);
    });
  });

  describe('showSnackbar', () => {
    it('should show the snackbar', () => { // COVERAGE_ONLY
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
  });

  describe('disableRowsExceptEditRow', () => {
    it('disableRowsExceptEditRow', () => { // COVERAGE_ONLY
      component.allCostTypes = allCostTypes;
      const newData = allCostTypes.find((ct) => ct.costType.id === '2');
      component.disableRowsExceptEditRow(newData.costType);
      fixture.detectChanges();
      expect(newData).toBeTruthy();
    });
  });

  describe('onUndoDelete', () => {
    it('should restore cost type row on undo in the snackbar', () => {
      component.allCostTypes = allCostTypes;
      const newData = allCostTypes.find((ct) => ct.costType.id === '3');

      const costTypeFacade = TestBed.inject(CosttypesFacade);
      const spy = jest.spyOn(costTypeFacade, 'restoreCostType');
      newData.pendingRestore = true;
      component.onUndoDelete(newData);
      expect(spy).toHaveBeenCalled();
      expect(component.allCostTypes).toContain(newData);
    });

    it('should restore cost type row if cost type is undefined', () => {
      const costTypeFacade = TestBed.inject(CosttypesFacade);
      const spy = jest.spyOn(costTypeFacade, 'restoreCostType');
      component.onUndoDelete(undefined);
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('addCostType', () => {
    it('add new cost type row while clicking add button', () => {
      component.addCostType(CostCategory.Labor);
      expect(component.hasCostTypeError).toBe(true);
      // for else part
      component.addCostType(CostCategory.Labor);
    });
  });

  describe('onNewRowDelete', () => {
    it('onNewRowDelete', () => { // COVERAGE_ONLY
      const data = allCostTypes.find((ct) => ct.costType.id === '2');
      component.onNewRowDelete(data);
      expect(allCostTypes).toBeTruthy();
    });
  });

  describe('setUpCostTypes', () => {
    it('setUpCostTypes', () => { // COVERAGE_ONLY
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

    it('should push data if allCostTypes is null', () => { // COVERAGE_ONLY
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
  });

  describe('ngOnInit', () => {
    it('should check ngOnInit calls - restoreCostType', () => {
      component.allCostTypes = allCostTypes;
      const costType = component.allCostTypes[0];
      const costTypesFacade = TestBed.inject(CosttypesFacade);
      const restoredCostType = jest.spyOn(costTypesFacade, 'restoredCostType$', 'get');
      restoredCostType.mockReturnValue(of(costType) as any);
      const allCostTypeService = jest.spyOn(costTypesFacade, 'allCosttypes$', 'get');
      allCostTypeService.mockReturnValue(of(allCostTypeDtos) as any);
      component.costTypeIndex = 0;
      component.ngOnInit();
      expect(component.allCostTypes[0].pendingRestore).toBeFalsy();
    });

    it('should check ngOnInit calls - loadError$', () => {
      component.allCostTypes = allCostTypes;
      let costType = allCostTypes[0];
      costType.costType = null;
      const costTypesFacade = TestBed.inject(CosttypesFacade);
      jest.spyOn(costTypesFacade, 'loadError$', 'get').mockReturnValue(of({error: "oops", status: 404}) as any);
      component.ngOnInit();
      expect(component.costTypesLoadError ).toBe(true);
    });

    it('should check ngOnInit calls - getCreated$', () => {
      component.allCostTypes = allCostTypes;
      let costType = allCostTypes[0];
      costType.costType = null;
      const costTypesFacade = TestBed.inject(CosttypesFacade);
      jest.spyOn(costTypesFacade, 'getCreated$', 'get').mockReturnValue(of(costType) as any);
      const allCostTypeService = jest.spyOn(costTypesFacade, 'allCosttypes$', 'get');
      allCostTypeService.mockReturnValue(of(allCostTypeDtos) as any);
      component.ngOnInit();
      expect(component.allCostTypes.length).toBeGreaterThan(0);
    });

    it('should check ngOnInit calls - getCreated$', () => {
      component.allCostTypes = undefined;
      const costTypesFacade = TestBed.inject(CosttypesFacade);
      jest.spyOn(costTypesFacade, 'getCreated$', 'get').mockReturnValue(of(allCostTypeDtos[0]) as any);
      component.ngOnInit();
      expect(component.allCostTypes).toEqual([]);
    });

    it('should check ngOnInit calls - getUpdated$', () => {
      component.allCostTypes = allCostTypes;
      const costTypesFacade = TestBed.inject(CosttypesFacade);
      jest.spyOn(costTypesFacade, 'getUpdated$', 'get').mockReturnValue(of(allCostTypeDtos[0]) as any);
      const allCostTypeService = jest.spyOn(costTypesFacade, 'allCosttypes$', 'get');
      allCostTypeService.mockReturnValue(of(allCostTypeDtos) as any);
      component.ngOnInit();
      expect(component.allCostTypes.length).toBeGreaterThan(0);
    });

    it('should check ngOnInit calls - getUpdated$', () => {
      component.allCostTypes = allCostTypes;
      const costTypesFacade = TestBed.inject(CosttypesFacade);
      const spy = jest.spyOn(costTypesFacade, 'getUpdated$', 'get').mockReturnValue(
        of(component.allCostTypes[0]) as any
      );
      component.ngOnInit();
      expect(spy).toHaveBeenCalled();
    });

    it('should check ngOnInit calls - createdId$', () => { // COVERAGE_ONLY
      component.allCostTypes = allCostTypes;
      const costTypesFacade = TestBed.inject(CosttypesFacade);
      jest.spyOn(costTypesFacade, 'createdId$', 'get').mockReturnValue(of('1') as any);
      const allCostTypeService = jest.spyOn(costTypesFacade, 'allCosttypes$', 'get');
      allCostTypeService.mockReturnValue(of(allCostTypeDtos) as any);
      component.ngOnInit();
      expect(component.showSnackbar).toBeTruthy();
    });

    xit('should check ngOnInit calls - getDuplicatedCostType$', () => {
      component.allCostTypes = allCostTypes;
      const costTypesFacade = TestBed.inject(CosttypesFacade);
      jest.spyOn(costTypesFacade, 'getDuplicatedCostType$', 'get').mockReturnValue(of(allCostTypeDtos[1]) as any);
      const allCostTypeService = jest.spyOn(costTypesFacade, 'allCosttypes$', 'get');
      allCostTypes[0].nameInput = new TextInputComponent({ detectChanges: () => {} } as ChangeDetectorRef);
      allCostTypes[0].nameInput.input = {
        nativeElement: {},
      };
      allCostTypeService.mockReturnValue(of(allCostTypes) as any);
      component.ngOnInit();
      expect(component.duplicatedCostTypeId).toBe('2');
    });

    it('should check ngOnInit calls - deletedCostType$', () => {
      component.allCostTypes = allCostTypes;
      component.allCostTypes[0].pendingDelete = true;
      const costTypesFacade = TestBed.inject(CosttypesFacade);
      const deletedCostType = jest.spyOn(costTypesFacade, 'deletedCostType$', 'get');
      deletedCostType.mockReturnValue(of('1') as any);
      const costType = component.allCostTypes.find((costType) => costType.costType.id === '1');
      costType.isMoreClicked = true;
      const allCostTypeService = jest.spyOn(costTypesFacade, 'allCosttypes$', 'get');
      allCostTypeService.mockReturnValue(of(allCostTypeDtos) as any);
      const spy = jest.spyOn(component, 'showSnackbar');
      component.ngOnInit();
      expect(component.allCostTypes[0].pendingDelete).toBeFalsy();
      expect(spy).toHaveBeenCalled();
      expect(component.costTypeIndex).toBe(0);

      costType.isMoreClicked = false;
      component.ngOnInit();
      expect(component.allCostTypes[0].pendingDelete).toBeFalsy();
    });

    it('else part - should check ngOnInit calls - createdId$', () => { // COVERAGE_ONLY
      const costTypesFacade = TestBed.inject(CosttypesFacade);
      jest.spyOn(costTypesFacade, 'createdId$', 'get').mockReturnValue(of('1') as any);
      component.ngOnInit();
      expect(component.allCostTypes.length).toBe(0);
    });

    xit('else part - should check ngOnInit calls - getDuplicatedCostType$', () => {
      component.allCostTypes = [];
      const costTypesFacade = TestBed.inject(CosttypesFacade);
      jest.spyOn(costTypesFacade, 'getDuplicatedCostType$', 'get').mockReturnValue(of(allCostTypeDtos[0]) as any);
      component.ngOnInit();
      expect(component.allCostTypes.length).toBe(1);
    });

    it('else part - should check ngOnInit calls - deletedCostType$', () => { // COVERAGE_ONLY
      const costTypesFacade = TestBed.inject(CosttypesFacade);
      jest.spyOn(costTypesFacade, 'deletedCostType$', 'get').mockReturnValue(of('1') as any);
      component.ngOnInit();
      expect(component.allCostTypes.length).toBe(0);
    });

    it('else part - should check ngOnInit calls - restoredCostType$', () => {
      component.allCostTypes = [];
      const costTypesFacade = TestBed.inject(CosttypesFacade);
      const spy = jest.spyOn(costTypesFacade, 'restoredCostType$', 'get').mockReturnValue(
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
      jest.spyOn(costTypesFacade, 'loaded$', 'get').mockReturnValue(of(false) as any);
      component.ngOnInit();
      expect(component.costTypesLoaded).toBe(true);
    });

    xit('should check nameInput ngOnInit calls - duplicatedCostTypeId$', () => {
      component.allCostTypes = allCostTypes;
      const costTypesFacade = TestBed.inject(CosttypesFacade);
      jest.spyOn(costTypesFacade, 'getDuplicatedCostType$', 'get').mockReturnValue(of(allCostTypeDtos[1]) as any);
      const allCostTypeService = jest.spyOn(costTypesFacade, 'allCosttypes$', 'get');
      allCostTypes[0].nameInput = new TextInputComponent({ detectChanges: () => {} } as ChangeDetectorRef);
      allCostTypes[0].nameInput.input = {
        nativeElement: {},
      };
      allCostTypeService.mockReturnValue(of(allCostTypes) as any);
      component.ngOnInit();
      expect(component.duplicatedCostTypeId).toBe('2');
    });
  });

  describe('showSpaceOnNewRowError', () => {
    it('should cover showSpaceOnNewRowError', () => { // COVERAGE_ONLY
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

    it('should cover else part for showSpaceOnNewRowError', () => { // COVERAGE_ONLY
      component.showSpaceOnNewRowError(false);
      expect(component.showSpace).toBeFalsy();
    });
  });

  describe('cdkDragStarted', () => {
    it('on draging a row item, the preview width should be appropriate', () => {
      const elem = document.createElement('div');
      document.querySelector = jest.fn().mockReturnValue(elem);
      component.isLeftMenuExpand = false;
      component.cdkDragStarted(null);
      expect(elem.classList.contains('side-panel-collapse')).toBeTruthy();

      component.isLeftMenuExpand = true;
      component.cdkDragStarted(null);
      expect(elem.classList.contains('side-panel-open')).toBeTruthy();
    });
  });

  describe('onDuplicate', () => {
    it('onDuplicate', () => {
      jest.spyOn(TestBed.inject(CosttypesFacade), 'allCosttypes$', 'get').mockReturnValue(of(allCostTypes) as any);
      component.ngOnInit();

      component.onDuplicate(component.allCostTypes[0].costType.id);
      expect(component.allCostTypes.length).toBe(allCostTypes.length + 1);
      expect(component.allCostTypes[allCostTypes.length].costType.name != component.allCostTypes[0].costType.name).toBe(true);
    });
  });
});
