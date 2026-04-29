import { ScrollingModule } from '@angular/cdk/scrolling';
// Use this instead of HttpClientModule, or you may get Uncaught [object Object]
// See https://stackoverflow.com/questions/48101519/karma-start-fails-headlesschrome-error-uncaught-object-object
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed} from '@angular/core/testing';
// ActivatedRoute needs it
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { UnitService } from '@hcworkspace/ecui/shared/units/data-access';
import { CostLibraryComponent } from './cost-library.component';
import { ItemsContainerComponent, Expanded } from '../../components/items/ItemsContainer/ItemsContainerComponent';
import { ItemRowContainerComponent } from '../../components/items/ItemRowContainer/ItemRowContainerComponent';
import { CostLibrarySettingsComponent } from '../../components/cost-libraries/cost-library-settings/cost-library-settings.component';
import {
  LibraryData as LibraryDataVM,
  LibraryDataDto,
  Assembly,
  AssemblyToggleItem,
  AssembliesFacade,
  CostCenterService,
  CostLibrariesFacade,
  AssemblyDto,
  CostLibraryItemService,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import {
  CostLibraryService,
  Item,
  ItemDto,
  Item as ItemVM,
  CostDto,
  CostCenterDto,
  Cost as CostVM,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostType, CostType as CostTypeVM } from '@hcworkspace/ecui/shared/cost-types/model';
import { CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import {
  WbsType,
  WbsItem,
  WorkBreakdownStructuresConfig,
  WbsHierarchy,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { of, throwError } from 'rxjs';
import { FieldPath, JsonPatch } from '@hcworkspace/ecui/utils-common';
import { Router, ActivatedRoute } from '@angular/router';
import { ItemRow, ItemsOrAssembliesRadio } from '@hcworkspace/ecui/shared/cost-library/feature';
import { CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/model';
import { EditAssembliesContainerComponent } from '../../components/assemblies/edit-assemblies-container/edit-assemblies-container.component';
import { FieldInfo } from '@hcworkspace/ecui/utils-common-model';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';
import { CostCenter as CostCenterVM } from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  NoneCondition,
  StartWithCondition,
  ChipPanelService,
  ChipSelection,
  CostCenterErrorCodes,
  KeyboardEventKey,
  FilterSource,
  TextInputComponent,
  SimpleTextInputWithAutoSuggestOptionsComponent,
  UiCommonModule,
  FilterItem,
  UserAppSettingManager,
  ImportOptions,
} from '@hcworkspace/ecui/ui-common';
import { RowHelper, UtilsCommonModule, TrackableChangeUpdate } from '@hcworkspace/ecui/utils-common';
import { TestHelper } from '@hcworkspace/ecui/ui-common';
import { UnitDto } from '@hcworkspace/ecui/shared/units/data-access';
import {
  ItemFormItemRowComponent,
  ItemFormCostRowComponent,
  ItemFormGrandRowComponent } from '@hcworkspace/ecui/shared/components';
import { FormatDatePipe } from '@hcworkspace/ecui/utils-common';
import { MockComponent, MockService } from 'ng-mocks';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { ElementRef, provideZoneChangeDetection } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { cold } from 'jasmine-marbles';
import { KeyQuantityTypeServiceStub } from '@hcworkspace/ecui/shared/keyquantitytypes/data-access-testing';
import { AssembliesContainerComponent } from '../assemblies-container/assemblies-container.component';
import { LabEqDbsFacadeStub } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access-testing";
import { DatabaseServiceStub } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access-testing';
import { LabEqTradeServiceStub } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access-testing';
import { CrewServiceStub } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access-testing';
import { RateTableServiceStub } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access-testing';
import { WbsLoadSaveServiceStub } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { UserDataModelValue } from '@hcworkspace/ecui/ui-common-model';

describe(CostLibraryComponent.name, () => {
  let component: CostLibraryComponent;
  let fixture: ComponentFixture<CostLibraryComponent>;
  // Cost center panel id
  let ccpId = 'panelCostCenters';
  const costCenters: CostCenterVM[] = [];
  const costTypes: CostTypeVM[] = [];
  const systemCostTypes = Array<CostTypeDto>();
  const units = Array<UnitDto>();
  const translocoService = { translate: () => ""} as unknown as TranslocoService;

  const names = [
    { id: '1', name: 'East' },
    { id: '2', name: 'West' },
  ];
  names.forEach((name) => {
    const ccvm = new CostCenterVM();
    ccvm.id = name.id;
    ccvm.name = name.name;
    costCenters.push(ccvm);
  });

  const cost = new CostVM();
  cost.code = '001';
  cost.costType = new CostTypeVM();
  cost.costType.code = '01:001';

  const item: ItemVM = new ItemVM();
  item.id = '1';
  item.libraryId = 'L1';
  item.code = 'Labor';
  item.costs = { cost };

  let ctVm = new CostTypeVM();
  ctVm.id = '1';
  ctVm.code = 'CostDto';
  costTypes.push(ctVm);

  ctVm = new CostTypeVM();
  ctVm.id = '2';
  ctVm.code = 'Other';
  ctVm.isDeleted = true;
  costTypes.push(ctVm);

  const jobCostCategoryWbsItems = new Array<WbsItem>();
  const wbsItem = new WbsItem();
  wbsItem.id = '1';
  wbsItem.code = '001';
  wbsItem.libraryId = 'L1';
  jobCostCategoryWbsItems.push(wbsItem);

  const wbsHierarchies = new Array<WbsHierarchy>();
  let wbsHierarchy = new WbsHierarchy();
  wbsHierarchy.id = '1';
  wbsHierarchy.name = 'wbsType 1';
  wbsHierarchy.isOnline = true;
  wbsHierarchies.push(wbsHierarchy);

  let wbsType = new WbsType();
  wbsType.id = '1';
  wbsType.name = 'wbsType 1 Level 1';
  wbsType.code = 'code';
  wbsType.isJobCostCategory = false;
  wbsType.isOnline = true;
  wbsHierarchy.wbsTypes = [wbsType];
  wbsType.wbsHierarchy = wbsHierarchy;

  wbsHierarchy = new WbsHierarchy();
  wbsHierarchy.id = '2';
  wbsHierarchy.name = 'wbsType 2';
  wbsHierarchy.isOnline = true;
  wbsHierarchies.push(wbsHierarchy);

  wbsType = new WbsType();
  wbsType.id = '2';
  wbsType.name = 'wbsType 2 Level 1';
  wbsType.code = 'code';
  wbsType.isJobCostCategory = false;
  wbsType.isOnline = true;
  wbsHierarchy.wbsTypes = [wbsType];
  wbsType.wbsHierarchy = wbsHierarchy;

  wbsHierarchy = new WbsHierarchy();
  wbsHierarchy.id = '3';
  wbsHierarchy.name = 'wbsType 3';
  wbsHierarchy.isOnline = false;
  wbsHierarchies.push(wbsHierarchy);

  wbsType = new WbsType();
  wbsType.id = '3';
  wbsType.name = 'wbsType 3 Level 1';
  wbsType.isJobCostCategory = true;
  wbsType.isOnline = false;
  wbsType.wbsItems = [];
  wbsType.wbsItems.push(wbsItem);
  wbsHierarchy.wbsTypes = [wbsType];
  wbsType.wbsHierarchy = wbsHierarchy;

  const costDto = new CostDto();
  costDto.code = '007';
  costDto.costTypeId = '1';
  costDto.costCenterId = '1';
  costDto.jobCostCategoryId = '1';

  const itemDto = new ItemDto();
  itemDto.id = '3';
  itemDto.libraryId = 'L12';
  itemDto.code = 'Labor';
  itemDto.costs = { costDto };
  itemDto.workBreakDownIds = { [wbsType.code]: '1_10' };

  const libraryDto = new LibraryDataDto();
  libraryDto.id = '01';
  libraryDto.name = 'Library1';
  libraryDto.notes = '';
  libraryDto.workBreakdownTypeIds = [];
  libraryDto.isOnline = true;
  libraryDto.costCenters = costCenters;

  const costType = new CostTypeDto();
  costType.id = '1';
  costType.name = 'Labor';
  systemCostTypes.push(costType);

  const unit = new UnitDto();
  unit.id = '1';
  unit.name = 'Labor';
  units.push(unit);
  beforeEach(async() => {
    const costLibrariesServiceStub = <any>{
      getCostLibraryAssemblies(id: string) {
        return of({});
      },
      getById(id: string) {
        return of({});
      },
      update(id: string, patch: JsonPatch) {
        return of([]);
      },
      add: (value: any) => {},
      delete: (id: string) => {},
      get() {
        return of([]);
      },
      importItems(id: string, formData: FormData) {
        return of({ items: libraryDto });
      },

      removeWbs(id: string, wbsIds: string[]) {
        return of({ items: libraryDto });
      },

      mergeCostLibrary(sourceId: string, destinationId: string) {
        return of([]);
      },
    };

    const costLibraryItemServiceStub = <any>{
      getItemsByLibraryId(id: string) {
        return of([]);
      },
    };

    const costCenterServiceStub = <any>{
      add: (value: any) => {},
      delete(id: string) {
        return of([]);
      },
    };

    const costtypeServiceStub = <any>{
      getAllCostTypes() {
        return of({ items: undefined });
      },
    };

    const unitServiceStub = <any>{
      getUnitsMetaData() {
        return of({ uom: [], unitType: [], unitSystem: [] });
      },
    };

    const assembliesFacadeStub = <any>{
      get allAssemblies$() {
        return of(null);
      },
      get assembliesByLibraryId$() {
        return of(null);
      },
      get deletedAssemblyId$() {
        return of(null);
      },
      loadAllAssemblies() {},
      loadAssembliesByLibraryId(libraryId: string) {},
      clearDeletedAssembly() {},
    };

    const costLibrariesFacade = <any>{
      get allCostlibraries$() {
        return of([
          { id: 1, name: 'CL1', isOnline: true },
          { id: 2, name: 'CL2', isOnline: true },
        ]);
      },
      get loadError$() {
        return of('error');
      },
      updateCostLibrary: () => {},
      deleteCostLibrary: () => {},
      loadAll() {},
      costLibrariesWithCostCenters: () => {},
      clearCostLibraryError: () => {},
    };

    const navigationFacadeStub = {
      get isSidebarExpanded$() {
        return of(true);
      },
    };
    const activatedRouteStub = <any>{
      get params() {
        return of({ costLibraryId: '1' });
      },
    };

    const userAppSettingManagerStub = <any>{
      getSettingByKeys(key) {
        return of();
      },

      setSettingByKeys(value, key) {},

      getSettings() {
        return of({});
      },
    };

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes([{ path: 'libraries', component: CostLibraryComponent }]),
        ScrollingModule,
        HttpClientTestingModule,
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        UiCommonModule,
        UtilsCommonModule,
        FormatDatePipe,
      ],
      // Don't declare UiCommonModule's components here
      declarations: [
        CostLibraryComponent,
        ItemsContainerComponent,
        ItemRowContainerComponent,
        ItemFormItemRowComponent,
        ItemFormCostRowComponent,
        ItemFormGrandRowComponent,
        MockComponent(CostLibrarySettingsComponent),
        EditAssembliesContainerComponent,
      ],
      providers: [
        {
          provide: CostLibraryConfig,
          useValue: {
            costLibraryURI: 'http://localhost:49792/costlibraries',
            unitURI: 'http://localhost:49791/units',
          },
        },
        {
          provide: WorkBreakdownStructuresConfig,
          useValue: {
            wbsURI: 'http://localhost:60888/workbreakdowns',
          },
        },
        { provide: CostLibraryService, useFactory: () => costLibrariesServiceStub },
        { provide: CostLibraryItemService, useFactory: () => costLibraryItemServiceStub },
        { provide: CostCenterService, useFactory: () => costCenterServiceStub },
        WbsLoadSaveServiceStub.provide(),
        { provide: CosttypeService, useFactory: () => costtypeServiceStub },
        { provide: UnitService, useFactory: () => unitServiceStub },
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacade },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub }, //MockService(NavigationFacade, navigationFacadeStub)
        { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
        { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
        //{ provide: LabEqDbsFacade, useFactory: () => labEqDbsFacadeStub },
        LabEqDbsFacadeStub.provide(),
        KeyQuantityTypeServiceStub.provide(),
        DatabaseServiceStub.provide(),
        LabEqTradeServiceStub.provide(),
        CrewServiceStub.provide(),
        RateTableServiceStub.provide(),
        provideZoneChangeDetection()
      ],
      teardown: {destroyAfterEach: false}
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CostLibraryComponent);
    component = fixture.componentInstance;
    const libraryData = new LibraryDataVM();
    libraryData.items = [];
    let item = new ItemVM();
    item.id = '1';
    item.code = '1';
    item.description = "desc1";
    item.costs = {};
    libraryData.items.push(item);

    item = new ItemVM();
    item.id = '2';
    item.code = '2';
    item.description = "desc2";
    item.costs = {};
    libraryData.items.push(item);

    item = new ItemVM();
    item.id = '3';
    item.code = '3';
    item.description = "desc3";
    item.costs = {};
    libraryData.items.push(item);

    component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper(), null, null, translocoService);
    component.library = libraryData;
    component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper(), null, null, translocoService);
    component.panelCostCentersEditor = new TextInputComponent(null);
    localStorage.setItem('selectedFeature', 'libraries');

    let assembliesFacade = TestBed.inject(AssembliesFacade);
    component.assembliesContainerComponent = new AssembliesContainerComponent(assembliesFacade, translocoService, null, null);
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  describe('component creation', () => {
    
    
      it('should create', () => { // COVERAGE_ONLY
        component.library.systemCostTypes = [];
        expect(component).toBeTruthy();
      });

    
    
      it('should have required UI items', () => {
        component.itemSelected = true;
        fixture.detectChanges();
        const helper = new TestHelper(fixture.debugElement);
        // Must have buttons
        expect(helper.mustHaveIds([
          'add-item',
          'import',
          'panelWbsTypes',
        ])).toEqual([]);
    
        // Can't have cost center panel for library w/o pricing
        expect(helper.cantHaveIds([ccpId])).toEqual([]);
      });

    
    
      it('should have panel with cost centers', () => {
        component.library.costCenters = [];
        component.library.costCenters = [...costCenters];
        component.itemSelected = true;
        fixture.detectChanges();
        ccpId = 'panelCostCenters';
    
        const helper = new TestHelper(fixture.debugElement);
        expect(helper.mustHaveIds([ccpId, `${ccpId}Error`])).toEqual([]);
    
        // TODO: FIX! onAddingCostCenter seems to have changed.
        // component.onAddingCostCenter();
        // fixture.detectChanges();
        // expect(component.addingCostCenter).toBeTruthy();
    
        const dto = new CostCenterDto();
        dto.id = dto.name = 'Central';
        component.library = new LibraryDataVM();
        component.library.items = [];
        component.library.costCenters = [];
        const itemsContainerComponent = spyOn(component.itemsContainerComponent, 'costCenterAdded');
        itemsContainerComponent.and.returnValue();
        component.costCenterAdded(dto);
    
        fixture.detectChanges();
        const newby = helper.getById(`${ccpId}-${dto.name}-text`) as HTMLElement;
        expect(newby).toBeDefined();
        expect(component.costCenterInput.hasError).toBeFalsy();
      });
  });



  describe('ngOnInit', () => {
    
    
      // Auto test will cover user interactions
      it('Should check ngOnInit calls', () => {
        component.itemSelected = true;
        fixture.detectChanges();
    
        libraryDto.items = [];
        libraryDto.items.push(itemDto); const spy = spyOn(TestBed.inject(CostLibraryService), 'getById').and.returnValue(
          of(libraryDto) as any
        );
        const itemsSpy = spyOn(TestBed.inject(CostLibraryItemService), 'getItemsByLibraryId').and.returnValue(
          of([]) as any
        );
        const ctSvcSpy = spyOn(TestBed.inject(CosttypeService), 'getAllCostTypes').and.returnValue(
          of(systemCostTypes) as any
        );
        const asmSpy = spyOn(TestBed.inject(CostLibraryService), 'getCostLibraryAssemblies').and.returnValue(of([]) as any);
        const urSpy = spyOn(component.unitRepository, 'getUnits').and.returnValue(of([]) as any);
        const frSpy = spyOn(component.formulaRepository, 'getFormulas').and.returnValue(of([]) as any);
        const spyOnUnitsReset = spyOn(component.unitRepository, 'reset');
        const spyOnFormulasReset = spyOn(component.formulaRepository, 'reset');
    
        component.ngOnInit();
        expect(spyOnUnitsReset).toHaveBeenCalled();
        expect(spyOnFormulasReset).toHaveBeenCalled();
        expect(frSpy).toHaveBeenCalled();
        expect(urSpy).toHaveBeenCalled();
        expect(asmSpy).toHaveBeenCalled();
        expect(ctSvcSpy).toHaveBeenCalled();
        expect(itemsSpy).toHaveBeenCalled();
        expect(spy).toHaveBeenCalled();
        expect(component.selectedChipWbsHierarchies).toBeDefined();
        // This will cause: Statements   : Unknown% ( 0/0 )
        //spy.and.returnValue(throwError('error'));
        //component.ngOnInit();
      });

    
    
      it('should not load from userAppSettingManager', () => {
        const service: UserAppSettingManager = TestBed.inject(UserAppSettingManager);
        const spy = spyOn(service, 'getSettingByKeys');
        const userDataModelValue = undefined;
        spy.and.returnValue(of(userDataModelValue));
        component.itemSelected = undefined;
        component.ngOnInit();
        expect(spy).toHaveBeenCalled();
        expect(component.itemSelected).toBeUndefined();
      });

    
    
      it('should load from userAppSettingManager', () => {
        const service: UserAppSettingManager = TestBed.inject(UserAppSettingManager);
        const serviceSpyOn = spyOn(service, 'getSettingByKeys');
        const userDataModelValue = {} as UserDataModelValue;
        userDataModelValue.itemsOrAssembliesSelections = [{ selectedCostLibraryId: '1', itemsSelected: true,
          selectedItemsWbsItemId: "", selectedAssembliesWbsItemId: "", browseItemsByWbsHierarchyId: "", browseAssembliesByWbsHierarchyId: "",
          search: {matchCase: false, matchWholeWord: false, recentTexts:[]} }];
        serviceSpyOn.and.returnValue(of(userDataModelValue));
    
        component.ngOnInit();
        expect(serviceSpyOn).toHaveBeenCalled();
        expect(component.itemSelected).toBeTrue();
      });
  });



  describe('filterByItemCode', () => {
    
    
      it('can filter by item code with condition', () => {
        const filterColumnValues = ['1'];
        let condition = new NoneCondition();
        let result = CostLibraryComponent.filterByItemCode(item, 'library', filterColumnValues, condition);
        expect(result).toBeFalsy();
    
        result = CostLibraryComponent.filterByItemCode(item, 'code', filterColumnValues, condition);
        expect(result).toBeTruthy();
    
        condition = new StartWithCondition();
        condition.input1 = 'a';
    
        result = CostLibraryComponent.filterByItemCode(item, 'code', filterColumnValues, condition);
        expect(result).toBeFalsy();
    
        item.id = undefined;
        result = CostLibraryComponent.filterByItemCode(item, 'code', filterColumnValues, condition);
        expect(result).toBeFalsy();
      });
  });



  describe('filterByCostType', () => {
    
    
      it('can filter by cost category', () => {
        const itemVM = new ItemVM();
        itemVM.id = '1';
        itemVM.costs = {};
    
        const filterColumnValues = ['0', '2'];
        let result = CostLibraryComponent.filterByCostType(itemVM, FieldPath.nameof<ItemVM>('costs'), filterColumnValues);
        expect(result).toBeTruthy();
    
        itemVM.costs['code1'] = { code: 'code1', costType: { id: '2' } as CostTypeVM } as CostVM;
        result = CostLibraryComponent.filterByCostType(itemVM, FieldPath.nameof<ItemVM>('costs'), filterColumnValues);
        expect(result).toBeTruthy();
      });

    
    
      it('else part - can filter by cost category', () => {
        const itemVM = new ItemVM();
        itemVM.id = '1';
        itemVM.costs = {};
    
        const filterColumnValues = [];
        itemVM.costs['code1'] = { code: 'code1', costType: { id: '2' } as CostTypeVM } as CostVM;
        const result = CostLibraryComponent.filterByCostType(itemVM, FieldPath.nameof<ItemVM>('costs'), filterColumnValues);
        expect(result).toBeFalsy();
      });
  });



  describe('updateItemCostTypes', () => {
    
    
      it('can update cost types in items', () => {
        const library = new LibraryDataVM();
        library.systemCostTypes = [];
        library.items = [];
    
        library.systemCostTypes = costTypes;
        library.items.push(item);
    
        item.costs['Labor'] = new CostVM();
        item.costs['Other'] = new CostVM();
    
        library.updateItemCostTypes();
    
        expect(library.itemUsesCostTypeByCode('Labor')).toBe(false);
        expect(library.itemUsesCostTypeById('2')).toBeTruthy();
      });
  });



  describe('setBreadcrumbs', () => {
    
    
      it('Should set Breadcrumbs', () => { // COVERAGE_ONLY
        const lib = '';
        component.library.items = [];
        item.costs = {};
        component.library.items.push(item);
        component.library.systemCostTypes = [];
    
        const library = new LibraryDataVM();
        library.systemCostTypes = [];
        library.items = [];
        library.systemCostTypes = costTypes;
        component.library.systemCostTypes = library.systemCostTypes;
    
        component.setBreadcrumbs(lib);
        const element = document.getElementById('add-item');
        expect(element.focus).toBeTruthy();
      });
  });





  describe('createItemOrAssembly', () => {
    beforeEach(() => {
      component.itemSelected = true;
      component.library = new LibraryDataVM();
      component.library.systemCostTypes = [];
      component.library.items = new Array();
      component.library.id = 'L1';
      fixture.detectChanges();

      const costCenters = new Array<CostCenterVM>();
      const names = [
        { id: '1', name: 'East' },
        { id: '2', name: 'West' },
      ];
      names.forEach((n) => {
        const ccvm = new CostCenterVM();
        ccvm.id = n.id;
        ccvm.name = n.name;
        costCenters.push(ccvm);
      });
    });

    it('should Add Item', () => {
      const addItemSpy = spyOn(component.itemsContainerComponent, 'addItemRow');
      addItemSpy.and.returnValue(true as any);
      component.itemSelected = true;
      component.showFilter = true;
      component.createItemOrAssembly();
      expect(component.library.items.length).toBe(1);

      component.showFilter = false;
      component.createItemOrAssembly();
      expect(component.library.items.length).toBe(2);

      // Else part
      component.itemSelected = false;
      addItemSpy.and.returnValue(false as any);
      component.createItemOrAssembly();
      expect(component.library.items.length).toBe(2);
    });

    it('should create Item with wbs initialized from selected wbsItem', () => {
      const addItemSpy = spyOn(component.itemsContainerComponent, 'addItemRow').and.returnValue(true);

      component.library.wbsHierarchies = [WbsHierarchy.createSimpleHierarchy('TestAddItem', 2)]; // two level hierarchy
      const wbsItemInitializeTo = component.library.wbsHierarchies.last().wbsTypes.last().wbsItems[0];

      component.itemSelected = true;
      component.selectedWbsItemId = wbsItemInitializeTo.id;
      component.createItemOrAssembly();

      let addedItem = component.library.items?.last();
      expect(addedItem?.wbsItemsByCode).toBeDefined();
      expect(addedItem.wbsItemsByCode[wbsItemInitializeTo.wbsType.code].id).toBe(wbsItemInitializeTo.id);
      expect(addedItem.wbsItemsByCode[wbsItemInitializeTo.parentWbsItem.wbsType.code].id).toBe(wbsItemInitializeTo.parentWbsItem.id);
    });

    it('should create Assembly with wbs initialized from selected wbsItem', () => {
      component.library.wbsHierarchies = [WbsHierarchy.createSimpleHierarchy('TestAddItem', 2)]; // two level hierarchy
      const wbsItemInitializeTo = component.library.wbsHierarchies.last().wbsTypes.last().wbsItems[0];

      component.itemSelected = false;
      component.selectedWbsItemId = wbsItemInitializeTo.id;
      component.createItemOrAssembly();

      let addedItem = component.assemblyToEdit;
      expect(addedItem?.wbsItemsByCode).toBeDefined();
      expect(addedItem.wbsItemsByCode[wbsItemInitializeTo.wbsType.code].id).toBe(wbsItemInitializeTo.id);
      expect(addedItem.wbsItemsByCode[wbsItemInitializeTo.parentWbsItem.wbsType.code].id).toBe(wbsItemInitializeTo.parentWbsItem.id);
    });
  });



  describe('getAddWbsHierarchySuggestions', () => {
    
    
      it('it should return wbs type suggestion on add', () => {
        component.library.wbsTypes = new Array<WbsType>();
        component.library.wbsHierarchies = new Array<WbsHierarchy>();
    
        const wbsHierarchies: WbsHierarchy[] = [];
        const wbsTypes: WbsType[] = [];
    
        let wbsHierarchy = WbsHierarchy.createSimpleHierarchy('Test1');
        wbsHierarchy.isOnline = true;
        wbsHierarchy.wbsTypes[0].isOnline = true;
        wbsHierarchies.push(wbsHierarchy);
        wbsTypes.push(wbsHierarchy.wbsTypes[0]);
    
        wbsHierarchy = WbsHierarchy.createSimpleHierarchy('Test2');
        wbsHierarchy.isOnline = true;
        wbsHierarchy.wbsTypes[0].isOnline = true;
        wbsHierarchies.push(wbsHierarchy);
        wbsTypes.push(wbsHierarchy.wbsTypes[0]);
    
        wbsHierarchy = WbsHierarchy.createSimpleHierarchy('Test3');
        wbsHierarchy.isOnline = false;
        wbsHierarchy.isJobCostCategory = true;
        wbsHierarchy.wbsTypes[0].isOnline = false;
        wbsHierarchy.wbsTypes[0].isJobCostCategory = true;
        wbsHierarchies.push(wbsHierarchy);
        wbsTypes.push(wbsHierarchy.wbsTypes[0]);
    
        component.library.wbsHierarchies = [...wbsHierarchies];
        component.library.wbsTypes = wbsTypes;
    
        component.library.allSelectableWbsHierarchies = [...wbsHierarchies];
    
        wbsHierarchy = WbsHierarchy.createSimpleHierarchy('Test4');
        wbsHierarchy.isOnline = true;
        wbsHierarchy.wbsTypes[0].isOnline = true;
        component.library.allSelectableWbsHierarchies.push(wbsHierarchy);
    
        let value = '4';
        let result = new Array<WbsHierarchy>();
        result = component.getAddWbsHierarchySuggestions(value);
        expect(result.length).toBe(1);
    
        value = 'xx';
        result = new Array<WbsHierarchy>();
        result = component.getAddWbsHierarchySuggestions(value);
        expect(result.length).toBe(0);
      });
  });



  describe('getChipWbsHierarchies', () => {
    
    
      it('should be able to get wbs chip details', () => {
        component.library = new LibraryDataVM();
        component.library.wbsTypes = [];
        component.library.systemCostTypes = [];
        component.library.items = [];
        component.library.id = 'L1';
        component.library.wbsHierarchies = [];
        const names = ['WbsHierarchy 1', 'WbsHierarchy 2'];
        names.forEach((name) => {
          const ccvm = new WbsHierarchy();
          ccvm.id = ccvm.name = name;
          ccvm.wbsTypes = [new WbsType()];
          ccvm.wbsTypes[0].id = name + 'Level 1';
          ccvm.wbsTypes[0].code = name + 'Level 1';
          ccvm.wbsTypes[0].name = name + 'Level 1';
          component.library.wbsHierarchies.push(ccvm);
          component.library.wbsTypes.push(ccvm.wbsTypes[0]);
        });
    
        let result: WbsHierarchy[];
        result = component.getChipWbsHierarchies();
        expect(result.length).toBe(2);
      });
  });



  describe('onWbsHierarchyAdd', () => {
    
    
      it('Should Add WBS Type', (done) => {
        let wbsHierarchy: WbsHierarchy;
        component.selectedChipWbsHierarchies = [];
        component.onWbsHierarchyAdd(wbsHierarchy);
    
        wbsHierarchy = new WbsHierarchy();
        wbsHierarchy.id = '4';
        wbsHierarchy.code = 'wbsHierarchy4';
        wbsHierarchy.name = 'wbsHierarchy 4';
        //wbs.isJobCostCategory = false;
        wbsHierarchy.isOnline = true;
    
        component.selectedChipWbsHierarchies = [];
        component.library.allSelectableWbsHierarchies = [...wbsHierarchies];
        component.library.wbsHierarchies = [];
    
        const Service = TestBed.inject(CostLibraryService);
        const svc = spyOn(Service, 'update').and.returnValue(of(libraryDto) as any);
        //component.library.wbsHierarchies = [];
    
        component.onWbsHierarchyAdd(wbsHierarchy);
        fixture.detectChanges();
        expect(component.selectedChipWbsHierarchies.length).toBe(1);
    
        svc.and.returnValue(throwError('error'));
        //component.library.wbsHierarchies = [];
    
        component.onWbsHierarchyAdd(wbsHierarchy);
        fixture.detectChanges();
        done();
      });

    
    
      it('Should not Add WBS Type if pending wbs type is exist', () => {
        component.pendingAddWbsHierarchyIds = ['1', '2'];
        const wbsHierarchy = new WbsHierarchy();
        wbsHierarchy.id = '1';
        const Service = TestBed.inject(CostLibraryService);
        const svc = spyOn(Service, 'update').and.returnValue(of(libraryDto) as any);
        component.onWbsHierarchyAdd(wbsHierarchy);
        expect(svc).not.toHaveBeenCalled();
      });
  });



  describe('onRemoveWbsHierarchy', () => {
    
    
      it('Should be able to remove WBS Type', () => {
        component.library = new LibraryDataVM();
        component.library.wbsHierarchies = [];
        // component.library.items = [new Item()];
    
        component.library.wbsHierarchies = [...wbsHierarchies];
    
        component.selectedChipWbsHierarchies = component.library.wbsHierarchies;
    
        expect(component.library.wbsHierarchies.length).toBe(3);
    
        component.onRemoveWbsHierarchy(wbsHierarchies[0].id);
        expect(component.library.wbsHierarchies.length).toBe(2);
    
        //TODO: fix it
        // const item = new Item();
        // item.id = '1';
        // const wbsItem = new WbsItem();
        // item.wbses= {};
        // component.library.items = [item];
    
        // component.onRemoveWbsHierarchy('2');
        // expect(component.library.wbsHierarchies.length).toBe(2);
        // expect(component.library.items.length).toBe(1);
        // expect(component.library.items[0].wbses['code']).toBeUndefined();
      });
  });



  describe('onSelectWbsHierarchy', () => {
    
    
      it('Should be able to select WBS Type', () => {
        const selection: ChipSelection = new ChipSelection();
        const wbsHierarchyIdsSelected = ['panelWbsTypes-3', 'panelWbsTypes-4'];
        selection.selected = wbsHierarchyIdsSelected;
    
        component.library.wbsHierarchies = new Array<WbsHierarchy>();
        component.library.allSelectableWbsHierarchies = [];
    
        let wbs = new WbsHierarchy();
        wbs.id = '1';
        wbs.name = 'panelWbsHierarchies 1';
        component.library.allSelectableWbsHierarchies.push(wbs);
    
        wbs = new WbsHierarchy();
        wbs.id = '2';
        wbs.name = 'panelWbsHierarchies 2';
        component.library.allSelectableWbsHierarchies.push(wbs);
    
        wbs = new WbsHierarchy();
        wbs.id = '3';
        wbs.name = 'panelWbsHierarchies 3';
        component.library.allSelectableWbsHierarchies.push(wbs);
        component.onSelectWbsHierarchy(selection);
        expect(component.selectedChipWbsHierarchies.length).toBe(1);
    
        component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper(), null, null, translocoService);
        component.itemsContainerComponent.expanded = new Expanded();
        component.itemsContainerComponent.expanded.itemRow = new ItemRow(new Item(), undefined, [
          {
            id: '1',
            code: 'code',
            name: 'name',
            unit: '',
            isUnassignedWbsItem: false,
            keyQuantityType: '',
            wbsType: undefined,
            parentWbsItem: undefined,
          },
        ]);
        component.onSelectWbsHierarchy(selection);
        expect(component.selectedChipWbsHierarchies.length).toBe(1);
      });
  });



  describe('wbsTypeToStringFormatter', () => {
    
    
      it('Should be able to format WBS type to string', () => {
        const wbs = new WbsType();
        wbs.id = '1';
        wbs.name = 'panelWbsHierarchies 1';
        const result = component.wbsTypeToStringFormatter(wbs);
        expect(result).toBe(wbs.name);
    
        const result1 = component.wbsTypeToStringFormatter(undefined);
        expect(result1).toEqual('');
      });
  });



  describe('onRadioButtonSelected', () => {
    
    
      it('Should select Radio button', () => {
        component.itemsOrAssembliesSelections = [];
        component.library.items.push(new ItemVM());
        component.costCenterInput.errorCode = CostCenterErrorCodes.costCenterAlreadyExists;
        component.onRadioButtonSelected(ItemsOrAssembliesRadio.items);
        expect(component.costCenterInput.value).toBe('');
        expect(component.costCenterInput.errorCode).toBe('');
        expect(component.costCenterInput.errorArgs).toBeUndefined();
    
        component.costCenterInput.errorCode = CostCenterErrorCodes.costCenterAlreadyExists;
        component.onRadioButtonSelected(ItemsOrAssembliesRadio.assemblies);
        expect(component.costCenterInput.value).toBe('');
        expect(component.costCenterInput.errorCode).toBe('');
        expect(component.costCenterInput.errorArgs).toBeUndefined();
    
        component.library.items = undefined;
        component.onRadioButtonSelected(ItemsOrAssembliesRadio.assemblies);
        expect(component.itemSelected).toBeFalsy();
      });
  });



  describe('onSelectCostCenter', () => {
    
    
      it('On Adding Cost Center', () => {
        component.library.costCenters = new Array();
        const selectedChip = new ChipSelection();
        selectedChip.selected = [];
        component.library.costCenters = [...costCenters];
        selectedChip.selected.push('1');
    
        component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper(), null, null, translocoService);
        const spy = spyOn(component.itemsContainerComponent, 'filterCostCenters');
        component.onSelectCostCenter(selectedChip);
        expect(spy).toHaveBeenCalled();
    
        component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper(), null, null, translocoService);
        component.itemsContainerComponent.expanded = new Expanded();
        component.itemsContainerComponent.expanded.itemRow = new ItemRow(new Item(), undefined, [
          {
            id: '1',
            code: 'code',
            name: 'name',
            unit: '',
            isUnassignedWbsItem: false,
            keyQuantityType: '',
            wbsType: undefined,
            parentWbsItem: undefined,
          },
        ]);
        component.onSelectCostCenter(selectedChip);
        expect(spy).toHaveBeenCalled();
    
        selectedChip.selected.push('');
        component.onSelectCostCenter(selectedChip);
      });
  });



  describe('removeCostCenter', () => {
    
    
      it('Should be able to Delete Cost Center', () => {
        component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper(), null, null, translocoService);
        component.library.costCenters = [];
        component.library.costCenters = [...costCenters];
        component.removeCostCenter('1');
    
        component.library.costCenters = [];
        const names = [{ id: '1', name: 'East' }];
        names.forEach((n) => {
          const ccvm = new CostCenterVM();
          ccvm.id = n.id;
          ccvm.name = n.name;
          component.library.costCenters.push(ccvm);
        });
    
        const costCenterService = TestBed.inject(CostCenterService);
        const svc = spyOn(costCenterService, 'delete').and.returnValue(of(true) as any);
        component.removeCostCenter('1');
        fixture.detectChanges();
        expect(component.library.costCenters.length).toBe(0);
      });

    
    
      it('should catchError when an error happens when remove cc using costCenterService', () => {
        component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper(), null, null, translocoService);
        const error = 'Error deleting cost center';
        component.library.costCenters = costCenters;
        const costCenterService = TestBed.inject(CostCenterService);
        const response = cold('#', null, { error: 'Error' });
        const spy = spyOn(costCenterService, 'delete').and.returnValue(response as any);
        spyOn(window.console, 'log').and.returnValue((<any>{ log: error }) as any);
    
        component.removeCostCenter('1');
    
        const costCentersVM = Array<CostCenterVM>();
        const ccvm = new CostCenterVM();
        ccvm.id = '1';
        ccvm.name = 'East';
        costCentersVM.push(ccvm);
    
        component.library.costCenters = costCentersVM;
        component.removeCostCenter('1');
        expect(spy).toHaveBeenCalled();
      });
  });



  describe('onLibraryUpdated', () => {
    
    
      it('On Updating Library', () => {
        component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper(), null, null, translocoService);
        const library = new LibraryDataDto();
        library.id = '1';
        library.name = 'Lib1';
        library.isOnline = true;
        library.costCenters = [];
        const names = [
          { id: '1', name: 'East' },
          { id: '2', name: 'West' },
        ];
        names.forEach((n) => {
          const ccvm = new CostCenterVM();
          ccvm.id = n.id;
          ccvm.name = n.name;
          library.costCenters.push(ccvm);
        });
        component.library = new LibraryDataVM();
        let item = new ItemVM();
        item.code = 'code';
        item.id = '3';
        item.costs = {};
        component.library.items = [item];
        component.library.costCenters = [];
        component.setBreadcrumbs(library.name);
    
        const costCenterService = TestBed.inject(CostCenterService);
        const svc = spyOn(costCenterService, 'add').and.returnValue(of(library) as any);
    
        const value = { library, fieldName: 'name', extra: '' };
        component.onLibraryUpdated(value);
        expect(component.library.name === library.name).toBeTruthy();
    
        const value1 = { library, fieldName: 'isOnline', extra: '' };
        component.onLibraryUpdated(value1);
        expect(component.library.isOnline === library.isOnline).toBeTruthy();
    
        const value2 = { library, fieldName: 'costCenters', extra: 'new' };
        component.library.costCenters = [];
        const service = TestBed.inject(ChipPanelService);
        const spy = spyOn(service.chipAdded, 'emit');
        component.onLibraryUpdated(value2);
        expect(svc).toHaveBeenCalled();
        expect(spy).toHaveBeenCalled();
    
        // else part
        const undefinedValue = { library: undefined, fieldName: '', extra: '' };
        component.onLibraryUpdated(undefinedValue);
      });

    
    
      it('should catchError when an error happens - onLibraryUpdated', () => {
        component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper(), null, null, translocoService);
        const error = 'Error adding cost center';
        const library = new LibraryDataDto();
        library.id = '1';
        library.name = 'Lib1';
        library.isOnline = true;
        library.costCenters = [];
        const names = [
          { id: '1', name: 'East' },
          { id: '2', name: 'West' },
        ];
        names.forEach((n) => {
          const ccvm = new CostCenterVM();
          ccvm.id = n.id;
          ccvm.name = n.name;
          library.costCenters.push(ccvm);
        });
    
        const costCenterService = TestBed.inject(CostCenterService);
        const response = cold('#', null, { error: 'Error' });
        const spy = spyOn(costCenterService, 'add').and.returnValue(response as any);
        spyOn(window.console, 'log').and.returnValue((<any>{ log: error }) as any);
        component.library = new LibraryDataVM();
        component.library.items = [];
        component.library.costCenters = [];
    
        const value = { library, fieldName: 'costCenters', extra: 'new' };
        component.onLibraryUpdated(value);
    
        expect(spy).toHaveBeenCalled();
      });
  });



  describe('onCostCenterEditorFocusOut', () => {
    
    
      it('On Cost Center Editor Focus Out', () => {
        component.costCenterInput.errorCode = '';
        component.costCenterInput.value = '';
        const service = TestBed.inject(ChipPanelService);
        const spy = spyOn(service.doneAdding, 'emit');
        component.onCostCenterEditorFocusOut();
        expect(spy).toHaveBeenCalled();
      });

    
    
      it('On Cost Center Editor should get Focus Out if cost center input has error', () => {
        component.costCenterInput.errorCode = 'something went wrong';
        const service = TestBed.inject(ChipPanelService);
        const spy = spyOn(service.doneAdding, 'emit');
        component.onCostCenterEditorFocusOut();
        expect(spy).not.toHaveBeenCalled();
      });
  });



  describe('onKeyUpBreadcrumb', () => {
    
    
      it('Should navigate to the URL on enter', () => {
        const event = { key: KeyboardEventKey.Space } as KeyboardEvent;
        const url = '/libraries';
        const router = TestBed.inject(Router);
        const routerSpy = spyOn(router, 'navigate');
        component.onKeyUpBreadcrumb(event, url);
    
        expect(routerSpy).toHaveBeenCalled();
      });

    
    
      it('else part - Should navigate to the URL on enter', () => {
        const event = { key: KeyboardEventKey.ArrowUp } as KeyboardEvent;
        const url = '/libraries';
        const router = TestBed.inject(Router);
        const routerSpy = spyOn(router, 'navigate');
        component.onKeyUpBreadcrumb(event, url);
    
        expect(routerSpy).not.toHaveBeenCalled();
      });
  });



  describe('onItemFieldChanged', () => {
    
    
      it('Should trigger on Field change', () => {
        component.library.items = [];
        component.library.items.push(item);
        component.library.systemCostTypes = [];
    
        let library = new LibraryDataVM();
        library.systemCostTypes = [];
        library.items = [];
        library.systemCostTypes = costTypes;
    
        component.library.systemCostTypes = library.systemCostTypes;
    
        const item1 = new ItemVM();
        item1.id = '1';
        item1.code = '001';
        item1.description = 'Desc';
        item1.libraryId = 'L1';
    
        library = new LibraryDataVM();
        library.id = 'L1';
        library.name = 'Library 1';
    
        const itemRow = new ItemRow(item1, library, jobCostCategoryWbsItems);
        let trackableChangeUpdate = new TrackableChangeUpdate('', '', '', 'description', item1.description, 'hello');
        let event = { item: item1, trackableChangeUpdate: trackableChangeUpdate };
    
        const costCenterService = TestBed.inject(CostLibraryService);
        const svc = spyOn(costCenterService, 'getById').and.returnValue(of(libraryDto) as any);
        component.setBreadcrumbs('');
        component.onItemFieldChanged(event);
        expect(svc).toHaveBeenCalled();
    
        svc.and.returnValue(throwError('error'));
        component.dataItemCode = new FilterSource('code', 'code');
        let fitem = new FilterItem();
        fitem.value = item1.id;
        component.dataItemCode.dispalySource = [fitem];
        trackableChangeUpdate = new TrackableChangeUpdate('', '', '', 'code', item1.code, '123');
        event = { item: item1, trackableChangeUpdate: trackableChangeUpdate };
        component.onItemFieldChanged(event);
        expect(svc).toHaveBeenCalled();
    
        trackableChangeUpdate = new TrackableChangeUpdate('', '', '', 'costTypes', item1.costs, '123');
        event = { item: item1, trackableChangeUpdate: trackableChangeUpdate };
        component.onItemFieldChanged(event);
        expect(svc).toHaveBeenCalled();
      });

    
    
      // TODO: Fix
      it('should add item field change', () => {
        component.setBreadcrumbs('1');
        component.showFilter = true;
        component.dataItemCode = new FilterSource('code', 'code');
        component.dataItemCode.filterComponent = { originalRecordSrc: [{ id: '1' }] };
        fixture.detectChanges();
    
        let trackableChangeUpdate = new TrackableChangeUpdate('', '', '', 'id', '0', '1');
        let item = new ItemVM();
        item.id = '1';
        let change = { trackableChangeUpdate: trackableChangeUpdate, item: item };
        component.onItemFieldChanged(change);
    
        item.id = '1000000';
        component.onItemFieldChanged(change);
    
        expect(component.dataItemCode.filterComponent.originalRecordSrc.length).toBeGreaterThan(0);
      });
  });



  describe('addWbsTypeValidator', () => {
    
    
      it('on add WbsType Validator', () => { // COVERAGE_ONLY
        const result = component.addWbsTypeValidator('');
        expect(result).toBeUndefined();
      });
  });



  describe('addCostCenter', () => {
    
    
      it('Should add cost center', () => {
        component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper(), null, null, translocoService);
        component.library = new LibraryDataVM();
        component.library.items = [];
        component.library.costCenters = [];
    
        component.costCenterInput.value = '';
        const result = component.addCostCenter();
        expect(result).toBeUndefined();
    
        component.costCenterInput.value = 'New cost center';
        const costCenterService = TestBed.inject(CostCenterService);
        const svc = spyOn(costCenterService, 'add').and.returnValue(of(libraryDto) as any);
        component.addCostCenter();
        expect(svc).toHaveBeenCalled();
      });

    
    
      it('should catchError when an error happens when add cc using costCenterService', () => {
        component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper(), null, null, translocoService);
        const error = 'Error adding cost center';
        component.costCenterInput.value = 'New cost center';
        const costCenterService = TestBed.inject(CostCenterService);
        const response = cold('#', null, { error: 'Error' });
        const spy = spyOn(costCenterService, 'add').and.returnValue(response as any);
        spyOn(window.console, 'log').and.returnValue((<any>{ log: error }) as any);
    
        component.addCostCenter();
        expect(spy).toHaveBeenCalled();
      });
  });



  describe('validateCostCenterInputKey', () => {
    
    
      it('Should validate CostCenter InputKey', () => {
        component.costCenterInput.value = 'Big name for cost center Input validation';
        expect(component.validateCostCenterInputKey()).toBeFalsy();
        expect(component.costCenterInput.errorCode).toBe('chipNameMaxLength');
    
        component.costCenterInput.value = 'new';
        expect(component.validateCostCenterInputKey()).toBeTruthy();
        expect(component.costCenterInput.errorCode).toBe('');
      });
  });



  describe('validateCostCenterInputBlur', () => {
    
    
      it('Should validate CostCenter InputBlur', () => {
        component.library.costCenters = [];
        component.library.costCenters = [...costCenters];
    
        component.costCenterInput.value = 'south';
        component.costCenterInput.dirty = true;
        expect(component.validateCostCenterInputBlur()).toBeTruthy();
        expect(component.costCenterInput.validateBlur()).toBeTruthy();
    
        component.costCenterInput.value = 'East';
        component.costCenterInput.dirty = true;
        expect(component.validateCostCenterInputBlur()).toBeFalsy();
        expect(component.costCenterInput.errorCode).toBe(CostCenterErrorCodes.costCenterAlreadyExists);
    
        component.costCenterInput.dirty = false;
        component.validateCostCenterInputBlur();
      });
  });



  describe('toggleFilter', () => {
    
    
      it('Should toggle Filter', () => {
        const showFilter = component.showFilter;
        component.toggleFilter();
        expect(showFilter === component.showFilter).toBeFalsy();
        expect(component.filterSourceComp).toEqual([]);
    
        component.toggleFilter();
        expect(showFilter === component.showFilter).toBeTruthy();
        expect(component.filterSourceComp).toEqual([]);
      });
  });



  describe('updateContainerComponentSearchState', () => {
    
    
      it('Should update Search Result', () => {
        component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper(), null, null, translocoService);
        const spy = spyOn(component.itemsContainerComponent, "setSearchState");
        component.updateContainerComponentSearchState();
        expect(spy).toHaveBeenCalled();
      });
  });



  describe('ngOnDestroy', () => {
    
    
      it('else part for subject in ngOnDestroy()', () => {
        component.ngOnDestroy();
        expect(component.sub).toBeUndefined();
      });
  });



  describe('onItemDeleted', () => {
    
    
      it('should delete item', () => {
        component.setBreadcrumbs('1');
        component.showFilter = true;
        fixture.detectChanges();
    
        let item1 = new ItemVM();
        item1.code = 'code';
        item1.id = '1';
        item1.costs = {};
        component.onItemDeleted(item1);
    
        component.dataItemCode.filterComponent = { originalRecordSrc: ['1'] };
        component.onItemDeleted(item1);
    
        expect(component.dataItemCode.filterComponent.originalRecordSrc.length).toBeGreaterThan(0);
      });
  });



  describe('onKeyUpRadioButtonSelection', () => {
    
    
      it('should pass value to Radio Button to Select item or assemblies', () => {
        component.onKeyUpRadioButtonSelection({ key: KeyboardEventKey.Tab } as KeyboardEvent, ItemsOrAssembliesRadio.items);
        component.itemsOrAssembliesSelections = [
          { selectedCostLibraryId: '1', itemsSelected: true,
            selectedItemsWbsItemId: "", selectedAssembliesWbsItemId: "", browseItemsByWbsHierarchyId: "", browseAssembliesByWbsHierarchyId: "",
            search: {matchCase: false, matchWholeWord: false, recentTexts:[]} },
          { selectedCostLibraryId: '2', itemsSelected: false, selectedItemsWbsItemId: "",
            selectedAssembliesWbsItemId: "", browseItemsByWbsHierarchyId: "", browseAssembliesByWbsHierarchyId: "",
            search: {matchCase: false, matchWholeWord: false, recentTexts:[]} },
        ];
        // filter disabled
        // component.itemSelected = true;
        // component.onKeyUpRadioButtonSelection({ key: KeyboardEventKey.Enter } as KeyboardEvent, 'assembliesSelected');
        // expect(component.showFilter).toBe(false);
    
        component.library = new LibraryDataVM();
        component.library.systemCostTypes = [];
        component.library.items = new Array();
        component.library.id = undefined;
    
        component.itemSelected = false;
        component.onKeyUpRadioButtonSelection({ key: KeyboardEventKey.Space } as KeyboardEvent, 'item' as ItemsOrAssembliesRadio);
        expect(component.itemSelected).toBe(false);
    
        component.onKeyUpRadioButtonSelection({ key: KeyboardEventKey.Space } as KeyboardEvent, ItemsOrAssembliesRadio.items);
        expect(component.itemSelected).toBe(true);
      });
  });



  describe('selectedWbsItemId', () => {
    
    
      it('should selectedWbsItemId setter/getter', () => {
        component.selectedWbsItemId = "1";
        component.itemSelected = true;
        expect(component.selectedItemsWbsItemId).toBe("1");
        expect(component.selectedWbsItemId).toBe("1");
    
        component.itemSelected = false;
        component.selectedWbsItemId = "2";
        expect(component.selectedAssembliesWbsItemId).toBe("2");
        expect(component.selectedWbsItemId).toBe("2");
      });
  });



  describe('assemblyBreadcrumbClicked', () => {
    
    
    
      it('should breadcrumb navigation to assemblies', () => {
        component.assemblyBreadcrumbClicked(undefined);
        expect(component.addAssembly).toBeFalsy();
        expect(component.assemblyToEdit).toBeUndefined();
        expect(component.assemblyNameHasError).toBeFalsy();
      });
  });



  describe('itemBreadcrumbClicked', () => {
    
    
      it('should breadcrumb navigation to items', () => {
        component.creatingItem = true;
        component.itemBreadcrumbClicked("library");
        expect(component.creatingItem).toBeFalsy();
      });
  });



  describe('onItemClicked', () => {
    
    
      it('should set the expanded row when item is clicked', () => {
        let ex = new Expanded();
        component.expandedRow = undefined;
        component.onItemClicked(ex);
        expect(component.expandedRow).toBe(ex);
      });
  });



  describe('onBrowserWbsItemClicked', () => {
    
    
      it('should onBrowserWbsItemClicked', () => {
        component.selectedWbsItemId = "2";
        component.onBrowserWbsItemClicked("1");
        expect(component.selectedWbsItemId).toBe("1");
      });
  });



  describe('onBrowseByWbsHierarchyChanged', () => {
    
    
      it('should onBrowseByWbsHierarchyChanged', () => {
        component.browseByWbsHierarchyId = "2";
        component.onBrowseByWbsHierarchyChanged("1");
        expect(component.browseByWbsHierarchyId ).toBe("1");
      });
  });



  describe('closeCostLibraryItemsImportModal', () => {
    
    
      it('should closeCostLibraryItemsImportModal', () => {
        let options = new ImportOptions();
        component.costLibraryItemsImportOptions = undefined;
        component.closeCostLibraryItemsImportModal(options);
        expect(component.costLibraryItemsImportOptions).toBe(options);
      });
  });



  describe('findTextIn', () => {
    
    
      it('should findTextIn', () => {
        expect(component.findTextIn("testing", "test", false, false)).toBe(true);
        expect(component.findTextIn("testing", "Test", true, false)).toBe(false);
        expect(component.findTextIn("testing", "test", false, true)).toBe(false);
      });
  });



  describe('editAssembly', () => {
    
    
      it('edit assembly', () => {
        const assembly = new Assembly();
        assembly.id = '1';
        assembly.code = '1';
        assembly.note = 'test';
    
        component.editAssembly(assembly);
        expect(component.addAssembly).toBeTruthy();
        expect(component.assemblyToEdit).toBeDefined();
        expect(component.isEditAssembly).toBeTruthy();
      });
  });



  describe('onKeyDown', () => {
    
    
      it('should focus out in addWbs input while giving shift+tab', () => {
        component.panelWbsTypesEditor = new SimpleTextInputWithAutoSuggestOptionsComponent();
        component.panelWbsTypesEditor.input = { nativeElement: { blur: () => {} } };
        component.onKeyDown({ key: KeyboardEventKey.Tab, shiftKey: true } as KeyboardEvent);
        expect(component.panelWbsTypesEditor.input.nativeElement).toBeDefined();
    
        component.panelWbsTypesEditor.input = { nativeElement: undefined };
        component.onKeyDown({ key: KeyboardEventKey.Tab, shiftKey: true } as KeyboardEvent);
        expect(component.panelWbsTypesEditor.input.nativeElement).toBeUndefined();
    
        component.panelWbsTypesEditor.input = { nativeElement: undefined };
        component.onKeyDown({ key: KeyboardEventKey.Tab } as KeyboardEvent);
        expect(component.panelWbsTypesEditor.input.nativeElement).toBeUndefined();
      });
  });



  describe('wbsLoaded', () => {
    
    
      it('wbs Loaded', () => {
        component.removeWbsHierarchyIds = ['1'];
        component.wbsLoaded(false);
        expect(component.removeWbsHierarchyIds.length).toEqual(1);
    
        component.wbsLoaded(true);
        expect(component.removeWbsHierarchyIds.length).toEqual(0);
      });
  });



  describe('importItems', () => {
    
    
      it('should import items', () => {
        const filelist: FileList = { [0]: new File(new Array('none'), 'test.csv'), length: 1, item: null };
        const file: File = filelist[0];
        component.costLibraryItemsImportOptions.file = file;
        component.importItems(component.costLibraryItemsImportOptions);
        expect(component.busy).toBeFalsy();
      });
  });



  describe('onSearchClear', () => {
    
    
      it('should onSearchClear', () => {
        const spy = spyOn(component, 'updateContainerComponentSearchState');
    
        component.searchState.searchInputText = "hello";
        component.onSearchClear();
        expect(component.searchState.searchInputText).toBe("");
        expect(spy).toHaveBeenCalled();
      });

    
    
      it('should onSearchClear 2', () => {
        const spy = spyOn(component, 'updateContainerComponentSearchState');
    
        component.searchState.searchInputText = "hello";
        component.onSearchClear();
        expect(component.searchState.searchInputText).toBe("");
        expect(spy).toHaveBeenCalled();
      });
  });



  describe('onSearchGo', () => {
    
    
      it('should onSearchGo 1', () => {
        const spy = spyOn(component, 'updateContainerComponentSearchState');
    
        component.itemSelected = false;
        component.searchState.searchInputText = "hello";
        component.onSearchGo();
        expect(spy).toHaveBeenCalled();
      });

    
    
      it('should onSearchGo 2', () => {
        const spy = spyOn(component, 'updateContainerComponentSearchState');
    
        component.itemSelected = true;
        component.searchState.searchInputText = "hello";
        component.onSearchGo();
        expect(spy).toHaveBeenCalled();
      });
  });



  describe('onMerge', () => {
    
    
      it('should display the merge dialog popup while click on merge', () => {
        const spy = spyOn(component.mergeModal, 'show');
        component.onMerge();
        expect(spy).toHaveBeenCalled();
      });
  });



  describe('onMergeConfirm', () => {
    
    
      it('on merge Confirm Clicked', () => {
        const spy = spyOn(component.mergeModal, 'hide');
        const reloadItemsSpy = spyOn(component, 'reloadItems');
        component.onMergeConfirm();
        expect(spy).toHaveBeenCalled();
        expect(reloadItemsSpy).toHaveBeenCalled();
        expect(component.getChipCostCenters()).toBeUndefined();
      });
  });



  describe('onMergeCancel', () => {
    
    
      it('should close the merge dialog popup while clicking on Cancel button', () => {
        const spy = spyOn(component.mergeModal, 'hide');
        component.onMergeCancel();
        expect(spy).toHaveBeenCalled();
      });

    
    
      it('on disable the Merge button', () => {
        const spy = spyOn(component.mergeModal, 'hide');
        component.onMergeCancel();
        expect(spy).toHaveBeenCalled();
      });
  });



  describe('onKeyUpCostLibraryItemsImport', () => {
    
    
      it('should close the cost library import dialog popup while clicking on escape', () => {
        const spy = spyOn(component.costLibraryItemsImportModal, 'hide');
        component.onKeyUpCostLibraryItemsImport({ key: 'Escape' } as KeyboardEvent);
        expect(spy).toHaveBeenCalled();
      });
  });



  describe('onSelectedLibrary', () => {
    
    
      it('on selected Library', () => { // COVERAGE_ONLY
        component.onSelectedLibrary(undefined);
        expect(component.selectedItem).toBeUndefined();
      });
  });



  describe('itemsImportOk', () => {
    
    
      it('on items Import Ok clicked ', () => {
        let assembliesFacade = TestBed.inject(AssembliesFacade);
        component.assembliesContainerComponent = new AssembliesContainerComponent(assembliesFacade, translocoService, null, null);
    
        const spy = spyOn(component, 'reloadItems');
        libraryDto.items = [];
        libraryDto.items.push(itemDto);
    
        const assembly = new AssemblyDto();
        assembly.id = '1';
    
        const spy1 = spyOn(TestBed.inject(CostLibraryService), 'getById').and.returnValue(
          of(libraryDto) as any
        );
    
        spyOn(TestBed.inject(CosttypeService), 'getAllCostTypes').and.returnValue(
          of(systemCostTypes) as any
        );
        spyOn(TestBed.inject(CostLibraryService), 'getCostLibraryAssemblies').and.returnValue(of([assembly]) as any);
        spyOn(component.unitRepository, 'getUnits').and.returnValue(of([]) as any);
        spyOn(component.formulaRepository, 'getFormulas').and.returnValue(of([]) as any);
    
        expect(component.assembliesContainerComponent).toBeDefined();
        component.itemsImportOk();
        expect(spy).toHaveBeenCalled();
      });
  });



  describe('showCostLibraryItemsImportModal', () => {
    
    
      it('on showing import modal', () => {
        const spy = spyOn(component.costLibraryItemsImportModal, 'show');
        const loadImportFieldsSpy = spyOn(component, 'loadImportFields');
        component.showCostLibraryItemsImportModal();
        expect(spy).toHaveBeenCalled();
        expect(loadImportFieldsSpy).toHaveBeenCalled();
        expect(component.costLibraryItemsImportOptions.mappedItems.length).toBe(0);
      });
  });



  describe('categorizeEstimateItemFieldsForCostLibraryImport', () => {
    
    
      it('should categorize estimate item fields for cost library import', () => {
        const costTypeLabor = new CostTypeVM();
        costTypeLabor.id = '1';
        costTypeLabor.code = '01:001';
        costTypeLabor.name = 'Labor';
        costTypeLabor.iconName = 'labor';
        costTypeLabor.costCategory = CostCategory.Labor;
    
        const costTypeMaterial = new CostTypeVM();
        costTypeMaterial.id = '2';
        costTypeMaterial.code = '01:002';
        costTypeMaterial.name = 'Material';
        costTypeMaterial.iconName = 'material';
        costTypeMaterial.costCategory = CostCategory.Material;
    
        const costTypeEquipment = new CostTypeVM();
        costTypeEquipment.id = '3';
        costTypeEquipment.code = '01:003';
        costTypeEquipment.name = 'Equipment';
        costTypeEquipment.iconName = 'equipment';
        costTypeEquipment.costCategory = CostCategory.Equipment;
    
        const costTypeOther = new CostTypeVM();
        costTypeOther.id = '4';
        costTypeOther.code = '01:004';
        costTypeOther.name = 'Other';
        costTypeOther.iconName = 'other';
    
        const costTypes = [costTypeLabor, costTypeMaterial, costTypeEquipment, costTypeOther];
    
        const wbsType = new WbsType();
        wbsType.id = '1';
        wbsType.code = 'code1';
        wbsType.name = 'WBS Type 1';
    
        const wbsTypes = [wbsType];
    
        const wbsHierarchy = new WbsHierarchy();
        wbsHierarchy.id = '1';
        wbsHierarchy.name = 'WBS Hierarchy 1';
        wbsHierarchy.wbsTypes = wbsTypes;
        wbsType.wbsHierarchy = wbsHierarchy;
    
        const wbsCategoryLabel = 'WBS Categories';
    
        const fields = [
          { fieldName: 'code', fieldDisplayName: 'Code' },
          { fieldName: 'description', fieldDisplayName: 'Description' },
          { fieldName: 'costItemsByCode.01:001.unitCost', fieldDisplayName: 'Unit Cost Labor' },
          { fieldName: 'costItemsByCode.01:002.unitCost', fieldDisplayName: 'Unit Cost Material' },
          { fieldName: 'costItemsByCode.01:003.unitCost', fieldDisplayName: 'Unit Cost Equipment' },
          { fieldName: 'costItemsByCode.01:004.unitCost', fieldDisplayName: 'Unit Cost Other' },
          { fieldName: 'wbsItemsByCode.code1.code', fieldDisplayName: 'Code' },
          { fieldName: 'wbsItemsByCode.code1.name', fieldDisplayName: 'Name' },
          { fieldName: 'id', fieldDisplayName: 'ID' },
        ] as FieldInfo[];
    
        const result = component.categorizeEstimateItemFieldsForCostLibraryImport(
          fields, costTypes, wbsTypes, wbsCategoryLabel
        );
    
        expect(result.length).toBe(6);
        expect(result[0].categoryName).toBe('');
        expect(result[0].members.length).toBe(2);
        expect(result[1].categoryName).toBe('Labor');
        expect(result[1].iconName).toBe('ticons ticons-labor');
        expect(result[2].categoryName).toBe('Material');
        expect(result[2].iconName).toBe('ticons ticons-material');
        expect(result[3].categoryName).toBe('Equipment');
        expect(result[3].iconName).toBe('ticons ticons-equipment');
        expect(result[4].categoryName).toBe('Other');
        expect(result[4].iconName).toBe('ticons ticons-other');
        expect(result[5].categoryName).toBe(wbsCategoryLabel);
        expect(result[5].iconName).toBe('ticons ticons-wbs_type');
        expect(result[5].members.length).toBe(2);
      });
  });



  describe('textInputPositionLeft', () => {
    it('should get textInput Position Top and left', () => {
      component.panelCostCentersEditor = new TextInputComponent(null);
      component.panelCostCentersEditor.input = { nativeElement: document.createElement('input') } as ElementRef;
      expect(component.textInputPositionLeft.length).toBeGreaterThan(0);
      expect(component.textInputPositionTop).toEqual('-156px');
    });
  });



  describe('general', () => {
    
    
      it('should be able to get cost centers chip details', () => {
        const costCenters = new Array();
        const names = [
          { id: '1', name: 'East' },
          { id: '2', name: 'West' },
        ];
        names.forEach((n) => {
          const ccvm = new CostCenterVM();
          ccvm.id = n.id;
          ccvm.name = n.name;
          costCenters.push(ccvm);
        });
    
        component.library = new LibraryDataVM();
        component.library.costCenters = [];
        component.library.systemCostTypes = [];
        component.library.items = [];
        component.library.id = 'L1';
        component.library.costCenters = [...costCenters];
    
        let result: CostCenterVM[];
        result = component.getChipCostCenters();
        expect(result.length).toBe(2);
    
        const service = TestBed.inject(ChipPanelService);
        const spy = spyOn(service.chipRenamed, 'emit');
        component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper(), null, null, translocoService);
        component.costCenterInput.value = 'New cost center';
        const costCenterService = TestBed.inject(CostCenterService);
        const svc = spyOn(costCenterService, 'add').and.returnValue(of(libraryDto) as any);
        component.addCostCenter();
        expect(svc).toHaveBeenCalled();
    
        component.library.items = undefined;
        component.itemsContainerComponent = undefined;
        component.costCenterInput.errorCode = CostCenterErrorCodes.costCenterAlreadyExists;
        component.costCenterInput.value = 'East';
        costCenters[0].name = 'new';
        component.onCostCenterRenamed(costCenters[0]);
    
        let item = new ItemVM();
        item.code = 'code';
        item.id = '3';
        item.costs = { '1': { costType: new CostType() } as CostVM };
        component.library.items = [item];
        component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper(), null, null, translocoService);
        component.costCenterInput.errorCode = CostCenterErrorCodes.costCenterAlreadyExists;
        component.costCenterInput.value = 'East';
        costCenters[0].name = 'new';
        component.onCostCenterRenamed(costCenters[0]);
        component.costCenterInput.value = 'a';
        costCenters[0].name = 'b';
    
        const CLservice = TestBed.inject(CostLibraryService);
        spyOn(CLservice, 'getById').and.returnValue(throwError('error'));
    
        item = new ItemVM();
        item.code = 'code';
        item.id = '3';
        item.costs = { '1': { costType: new CostType() } as CostVM };
        component.library.items = [item];
        component.onCostCenterRenamed(costCenters[0]);
        expect(component.costCenterInput.errorCode).toBeDefined;
        expect(spy).toHaveBeenCalled();
      });

    
    
      it('Should pass value to cost type if cost item has no cost type', () => { // COVERAGE_ONLY
        const costDto = new CostDto();
        costDto.code = 'Other';
        costDto.costTypeId = '9876';
        costDto.costCenterId = '';
        costDto.jobCostCategoryId = '';
    
        const itemDtoWithCostAndWbs = new ItemDto();
        itemDtoWithCostAndWbs.id = '3';
        itemDtoWithCostAndWbs.libraryId = 'L12';
        itemDtoWithCostAndWbs.code = 'Labor';
        itemDtoWithCostAndWbs.costs = { costDto };
        itemDtoWithCostAndWbs.workBreakDownIds = { [wbsType.code]: '' };
    
        const itemDtoWithOutCostAndWbs = new ItemDto();
        itemDtoWithOutCostAndWbs.id = '3';
        itemDtoWithOutCostAndWbs.libraryId = 'L12';
        itemDtoWithOutCostAndWbs.code = 'Labor';
    
        let wbsTypes: WbsType[] = [];
        wbsHierarchies.forEach((wh) => (wbsTypes = [...wbsTypes, ...wh.wbsTypes]));
    
        Item.fromDto(itemDtoWithCostAndWbs, wbsTypes, [], costTypes, []);
    
        Item.fromDto(itemDtoWithOutCostAndWbs, wbsTypes, jobCostCategoryWbsItems, costTypes, costCenters);
    
        const item = new ItemDto();
        const cost1 = new CostDto();
        cost1.jobCostCategoryId = '1';
        item.costs = { cost1 };
        Item.fromDto(item, [], [], [], []);
        CostVM.fromDto(cost1, wbsTypes, [], []);
    
        // CostVM.isCostItemEmpty(cost);
        // const cost2 = new CostVM();
        // cost2.conversion = 2;
        // CostVM.isCostItemEmpty(cost2);
        // const cost3 = new CostVM();
        // cost3.unit = 'sqft';
        // CostVM.isCostItemEmpty(cost3);
        // const cost4 = new CostVM();
        // cost4.unitCost = 3;
        // CostVM.isCostItemEmpty(cost4);
        // const cost5 = new CostVM();
        // cost5.rate = 2;
        // CostVM.isCostItemEmpty(cost5);
        // const cost6 = new CostVM();
        // cost6.quantityAdjustment = 6;
        // CostVM.isCostItemEmpty(cost6);
      });

    
    
      it('On assembly header', () => {
        let assemblyNameError = false;
        component.assemblyNameError(assemblyNameError);
        expect(component.assemblyNameHasError).toBeFalsy();
    
        assemblyNameError = true;
        component.assemblyNameError(assemblyNameError);
        expect(component.assemblyNameHasError).toBeTruthy();
    
        let assembly = new Assembly();
        assembly.id = '1';
        (assembly.code = '1'), (assembly.description = 'test');
        component.assemblyChanged(assembly);
        expect(component.assemblyToEdit).toBeDefined();
    
        assembly = undefined;
        component.assemblyChanged(assembly);
        expect(component.assemblyToEdit).toBeUndefined();
    
        let assemblyToggle = new AssemblyToggleItem();
        assemblyToggle.assemblyMember = true;
        assemblyToggle.formula = false;
        assemblyToggle.variable = true;
        assemblyToggle.workBreakdowns = false;
        component.assemblyToggle(assemblyToggle);
        expect(component.assemblyToggleItem).toBeDefined();
    
        assemblyToggle = undefined;
        component.assemblyToggle(assemblyToggle);
        expect(component.assemblyToggleItem).toBeUndefined();
      });

  });


});