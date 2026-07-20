import { CUSTOM_ELEMENTS_SCHEMA, signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AssembliesFacade, ROUTE_PATHS } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import {
  Assembly,
  AssemblyItemUi,
  CalculationBaseType,
  ItemSourceType,
  SplitterConfig,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';

import { ContentListManagementApi } from '@hcworkspace/shared/content/list-management/api';
import { ContentListManagementApiService } from '@hcworkspace/shared/content/list-management/data-access';
import { ContentList } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { StoreModule } from '@ngrx/store';
import { AssemblyDetailsComponent } from '../../components/assembly-details/assembly-details.component';
import { AssemblyBuilderComponent } from './assembly-builder.component';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Guid } from 'guid-typescript';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';

describe('AssemblyBuilderComponent', () => {
  let component: AssemblyBuilderComponent;
  let fixture: ComponentFixture<AssemblyBuilderComponent>;
  let assembliesFacade: AssembliesFacade;
  let mepDialogService: MepDialogService;
  let contentListManagementApiMock: ContentListManagementApi;
  let featureFlagsApi: FeatureFlagsApi;
  let schedulesApi: SchedulesApi;

  const router: Router = <any>{
    navigate() {},
  };

  const CONTENT_DETAIL_AREA_INDEX = 0;
  const CONTENT_SEARCH_AREA_INDEX = 1;
  const MAX_AREA_SIZE = 100;
  const MIN_AREA_SIZE = 0;

  beforeEach(async () => {
    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    schedulesApi = MockService(SchedulesApi, {
      deleteAllSchedules: jest.fn(),
    });

    const defaultAssemblyBuilderConfig: SplitterConfig = {
      name: 'AssemblyBuilder',
      columns: [
        {
          size: 25,
          minSize: 25,
          rows: [],
        },
        {
          size: 75,
          minSize: 25,
          rows: [
            {
              size: 50,
              minSize: 25,
            },
            { size: 50, minSize: 25 },
          ],
        },
      ],
    };

    assembliesFacade = MockService(AssembliesFacade);
    assembliesFacade.assemblyItems$ = of([]);
    assembliesFacade.trackingAssemblyItems$ = of([]);
    assembliesFacade.isSpinnerVisible$ = of();
    assembliesFacade.selectedAssembly$ = of({ id: '' } as Assembly);
    assembliesFacade.selectedList$ = of({ id: '', isSeeded: false } as ContentList);
    assembliesFacade.splitterConfigurationForAssemblyBuilder$ = of(defaultAssemblyBuilderConfig);
    assembliesFacade.selectedDesignationInUse$ = of(false);

    contentListManagementApiMock = MockService(ContentListManagementApiService, {
      lists$: of([]),
    });

    const customerApiStub = {
      get selectedCustomerId() {
        return signal(null);
      },
    };

    const translocoServiceStub: TranslocoService = <any>{
      selectTranslate(key) {
        return of(key);
      },
      translate(key) {
        return key;
      },
      config: {
        availableLangs: ['en-en'],
        defaultLang: 'en-en',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    mepDialogService = MockService(MepDialogService, {
      customDialog: () => ({ afterClosed$: EMPTY }),
    });

    await TestBed.configureTestingModule({
      imports: [
        AssemblyBuilderComponent,
        StoreModule.forRoot({}),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
        { provide: AssembliesFacade, useValue: assembliesFacade },
        { provide: CustomerApi, useFactory: () => customerApiStub },
        { provide: Router, useFactory: () => router },
        { provide: MepDialogService, useValue: mepDialogService },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
        { provide: ContentListManagementApiService, useValue: contentListManagementApiMock },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: SchedulesApi, useValue: schedulesApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
    TestBed.overrideComponent(AssemblyBuilderComponent, {
      set: {
        imports: [TranslocoTestingModule],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
  });

  function initComponent() {
    fixture = TestBed.createComponent(AssemblyBuilderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  [
    { assemblyCategory: AssemblyCategory.Assembly, expected: true, assemblyName: 'test', onValidateAssembly: true },
    { assemblyCategory: AssemblyCategory.Assembly, expected: false, assemblyName: '', onValidateAssembly: true },
    { assemblyCategory: AssemblyCategory.Assembly, expected: false, assemblyName: 'test', onValidateAssembly: false },
    { assemblyCategory: AssemblyCategory.Assembly, expected: false, assemblyName: '', onValidateAssembly: false },
  ].forEach((testCase) =>
    it(`should set isAssemblyValid to ${testCase.expected} when onValidateAssembly is triggered and assemblyCategory is not a designation
      and assembly name ${testCase.assemblyName.length > 0 ? 'is' : 'is not'} valid`, () => {
      initComponent();
      component.assemblyCategory = testCase.assemblyCategory;
      component.assemblyName = testCase.assemblyName;
      const assemblyItems = [
        {
          id: '1',
          source: ItemSourceType.Topaz,
          sourceId: '23',
          labor: 1,
          price: 3,
          size: '1/2',
          itemDescription: 'description',
          calculationBase: CalculationBaseType.Count,
          quantity: 2,
        } as AssemblyItemUi,
      ];
      component.assemblyItems = assemblyItems;
      component.hasItems = true;
      component.onValidateAssembly(testCase.onValidateAssembly);

      expect(component.isAssemblyValid).toEqual(testCase.expected);
    })
  );

  it(`should set isAssemblyValid to false when onValidateAssembly is triggered and assembly is a designation
      and assembly assembly type is not set`, () => {
    initComponent();
    component.assemblyCategory = AssemblyCategory.Designation;
    component.assemblyName = 'test';
    const assemblyItems = [
      {
        id: '1',
        source: ItemSourceType.Topaz,
        sourceId: '23',
        labor: 1,
        price: 3,
        size: '1/2',
        itemDescription: 'description',
        calculationBase: CalculationBaseType.Count,
        quantity: 2,
      } as AssemblyItemUi,
    ];
    component.assemblyItems = assemblyItems;
    component.hasItems = true;
    component.onValidateAssembly(true);

    expect(component.isAssemblyValid).toEqual(false);
  });

  describe('ngOnInit', () => {
    it('should set isDesignationInUse', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      assembliesFacade.selectedDesignationInUse$ = of(true);

      initComponent();

      expect(component.isDesignationInUse).toEqual(true);
    });

    it('selectedCustomerId', () => {
      const customerApi = TestBed.inject(CustomerApi);
      jest.spyOn(customerApi, 'selectedCustomerId').mockImplementation(signal('12345'));

      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const expectedContentList = { id: '123456' } as ContentList;
      assembliesFacade.selectedList$ = of(expectedContentList);

      initComponent();
      jest.spyOn(component, 'setupBreadCrumbs');

      expect(component.currentCustomerId).toEqual('12345');
    });

    it('should make isAssemblyValid true when assembly has items and name', () => {
      const expectedSelectedAssembly = {
        id: '123456',
        description: 'name',
      } as Assembly;
      const assemblyItems = [
        {
          id: '1',
          quantity: 2,
          source: ItemSourceType.Topaz,
          sourceId: '23',
          labor: 1,
          price: 3,
          size: '1/2',
          itemDescription: 'description',
          calculationBase: CalculationBaseType.Count,
        } as AssemblyItemUi,
      ];
      assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      initComponent();

      expect(component.isAssemblyValid).toBeTruthy();
    });

    it('should set hasItems to false if items array is 0', () => {
      assembliesFacade.assemblyItems$ = of([]);

      initComponent();
      component.hasItems = true;

      component.ngOnInit();

      expect(component.hasItems).toEqual(false);
    });

    it('should set the items array to an empty array if null', () => {
      const expectedSelectedAssembly = {
        id: '123456',
        description: 'name',
        assemblyType: AssemblyType.LengthAndCount,
      } as Assembly;

      assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
      assembliesFacade.assemblyItems$ = of(null);

      initComponent();
      component.hasItems = true;

      component.ngOnInit();

      expect(component.hasItems).toEqual(false);
      expect(component.assemblyItems).toEqual([]);
    });

    it('should make isAssemblyValid false when assembly has more than 100 items', () => {
      const expectedSelectedAssembly = {
        id: '123456',
        description: 'name',
      } as Assembly;
      const assemblyItem = {
        id: '1',
        quantity: 2,
        source: ItemSourceType.Topaz,
        sourceId: '23',
        labor: 1,
        price: 3,
        size: '1/2',
        itemDescription: 'description',
        calculationBase: CalculationBaseType.Count,
      } as AssemblyItemUi;

      const assemblyItems = new Array(101).fill({}).map(() => ({ ...assemblyItem }));
      assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      initComponent();

      expect(component.isAssemblyValid).toBeFalsy();
    });

    it('should make isAssemblyValid false when assembly all items with absolute calculation base ', () => {
      const expectedSelectedAssembly = {
        id: '123456',
        description: 'name',
      } as Assembly;
      const assemblyItem = {
        id: '1',
        quantity: 2,
        source: ItemSourceType.Topaz,
        sourceId: '23',
        labor: 1,
        price: 3,
        size: '1/2',
        itemDescription: 'description',
        calculationBase: CalculationBaseType.Absolute,
      } as AssemblyItemUi;

      const assemblyItems = new Array(20).fill({}).map(() => ({ ...assemblyItem }));
      assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      initComponent();

      expect(component.isAssemblyValid).toBeFalsy();
    });

    it('should set assemblyName if an assembly is selected', () => {
      const expectedSelectedAssembly = {
        id: '123456',
        description: 'name',
      } as Assembly;
      const assemblyItems = [
        {
          id: '1',
          quantity: 2,
          source: ItemSourceType.Topaz,
          sourceId: '23',
          labor: 1,
          price: 3,
          size: '1/2',
          itemDescription: 'description',
          calculationBase: CalculationBaseType.Count,
        } as AssemblyItemUi,
      ];
      assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      initComponent();

      expect(component.assemblyName).toEqual(expectedSelectedAssembly.description);
    });

    [null, undefined].forEach((name) => {
      it(`should set assemblyName from selectedAssembly if assemblyName is ${JSON.stringify(name)}`, () => {
        const expectedSelectedAssembly = {
          id: '123456',
          description: 'description',
        } as Assembly;

        const assemblyItems = [
          {
            id: '1',
            quantity: 2,
            source: ItemSourceType.Topaz,
            sourceId: '23',
            labor: 1,
            price: 3,
            size: '1/2',
            itemDescription: 'description',
            calculationBase: CalculationBaseType.Count,
          } as AssemblyItemUi,
        ];
        assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
        assembliesFacade.assemblyItems$ = of(assemblyItems);

        fixture = TestBed.createComponent(AssemblyBuilderComponent);
        component = fixture.componentInstance;
        const assemblyName = name;
        component.assemblyName = assemblyName;
        fixture.detectChanges();
        expect(component.assemblyName).toEqual(expectedSelectedAssembly.description);
      });
    });

    it(`should keep assemblyName when the assemblyName is not null or undefined`, () => {
      const expectedSelectedAssembly = {
        id: '123456',
        description: 'description',
      } as Assembly;

      const assemblyItems = [
        {
          id: '1',
          quantity: 2,
          source: ItemSourceType.Topaz,
          sourceId: '23',
          labor: 1,
          price: 3,
          size: '1/2',
          itemDescription: 'description',
          calculationBase: CalculationBaseType.Count,
        } as AssemblyItemUi,
      ];
      assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      fixture = TestBed.createComponent(AssemblyBuilderComponent);
      component = fixture.componentInstance;
      const assemblyName = 'assemblyNameTest';
      component.assemblyName = assemblyName;
      fixture.detectChanges();
      expect(component.assemblyName).toEqual(assemblyName);
    });

    it('should not set assemblyName if no assembly is selected', () => {
      assembliesFacade.selectedAssembly$ = of(null);

      initComponent();

      expect(component.assemblyName).toEqual(undefined);
    });

    it('should set key if an assembly is selected', () => {
      const expectedSelectedAssembly = {
        id: '123456',
        description: 'name',
        key: 'A1',
      } as Assembly;
      const assemblyItems = [
        {
          id: '1',
          quantity: 2,
          source: ItemSourceType.Topaz,
          sourceId: '23',
          labor: 1,
          price: 3,
          size: '1/2',
          itemDescription: 'description',
          calculationBase: CalculationBaseType.Count,
        } as AssemblyItemUi,
      ];
      assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      initComponent();

      expect(component.key).toEqual(expectedSelectedAssembly.key);
    });

    it('should keep key when the key is not undefined', () => {
      const expectedSelectedAssembly = {
        id: '123456',
        description: 'description',
        key: 'AssemblyKey',
      } as Assembly;
      const assemblyItems = [
        {
          id: '1',
          quantity: 2,
          source: ItemSourceType.Topaz,
          sourceId: '23',
          labor: 1,
          price: 3,
          size: '1/2',
          itemDescription: 'description',
          calculationBase: CalculationBaseType.Count,
        } as AssemblyItemUi,
      ];
      assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      fixture = TestBed.createComponent(AssemblyBuilderComponent);
      component = fixture.componentInstance;
      const key = 'existingKey';
      component.key = key;
      fixture.detectChanges();

      expect(component.key).toEqual(key);
    });

    it('should not set key if no assembly is selected', () => {
      assembliesFacade.selectedAssembly$ = of(null);

      initComponent();

      expect(component.key).toBeUndefined();
    });
  });

  describe('getTakeoffTypeFromAssemblyItems', () => {
    it('should return undefined if there are not items in the assembly', () => {
      initComponent();

      const result = component.getTakeoffTypeFromAssemblyItems();

      expect(result).toBeUndefined();
    });

    it('should return undefined if the items array is null', () => {
      assembliesFacade.assemblyItems$ = of(null);

      initComponent();

      const result = component.getTakeoffTypeFromAssemblyItems();

      expect(result).toBeUndefined();
    });

    it('should return Count if all the items in the Assembly have a calculationbase type of count', () => {
      assembliesFacade.assemblyItems$ = of([
        {
          id: '1',
          calculationBase: CalculationBaseType.Count,
        } as AssemblyItemUi,
        {
          id: '2',
          calculationBase: CalculationBaseType.Count,
        } as AssemblyItemUi,
      ]);

      initComponent();

      const result = component.getTakeoffTypeFromAssemblyItems();

      expect(result).toEqual(AssemblyType.Count);
    });

    it('should return Length if all the items in the Assembly have a calculationbase type of length', () => {
      assembliesFacade.assemblyItems$ = of([
        {
          id: '1',
          calculationBase: CalculationBaseType.Length,
        } as AssemblyItemUi,
        {
          id: '2',
          calculationBase: CalculationBaseType.Length,
        } as AssemblyItemUi,
      ]);

      initComponent();

      const result = component.getTakeoffTypeFromAssemblyItems();

      expect(result).toEqual(AssemblyType.Length);
    });

    it('should return LengthAndCount if the items in the Assembly have calculationbase types of both length and count', () => {
      assembliesFacade.assemblyItems$ = of([
        {
          id: '1',
          calculationBase: CalculationBaseType.Length,
        } as AssemblyItemUi,
        {
          id: '2',
          calculationBase: CalculationBaseType.Count,
        } as AssemblyItemUi,
      ]);

      initComponent();

      const result = component.getTakeoffTypeFromAssemblyItems();

      expect(result).toEqual(AssemblyType.LengthAndCount);
    });
  });

  describe('splitterConfigurationForAssemblyBuilder', () => {
    it('should set up config correctly', () => {
      initComponent();

      expect(component.config.columns[0].size.toFixed(29));
      expect(component.config.columns[0].minSize.toFixed(29));
      expect(component.config.columns[1].size.toFixed(71));
    });

    it('should set up config correctly after splitter update', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const enhancementsConfig: SplitterConfig = {
        name: 'AssemblyBuilder',
        columns: [
          {
            size: 50,
            minSize: 50,
            rows: [],
          },
          {
            size: 50,
            minSize: 50,
            rows: [
              {
                size: 50,
                minSize: 25,
              },
              { size: 50, minSize: 25 },
            ],
          },
        ],
      };

      assembliesFacade.splitterConfigurationForAssemblyBuilder$ = of(enhancementsConfig);

      initComponent();

      expect(component.config.columns[0].size.toFixed(50));
      expect(component.config.columns[0].minSize.toFixed(50));
      expect(component.config.columns[1].size.toFixed(50));
    });
  });

  describe('setupBreadCrumbs', () => {
    it('should set up the breadcrumbs correctly', () => {
      const selectedList = { id: '1', parentId: '2', description: 'Selected List' } as ContentList;
      const parentList1 = { id: '2', parentId: '3', description: 'Parent List 1' } as ContentList;
      const parentList2 = { id: '3', parentId: null, description: 'Parent List 2' } as ContentList;
      const lists = [selectedList, parentList1, parentList2];

      const assembliesFacade = TestBed.inject(AssembliesFacade);
      assembliesFacade.selectedList$ = of(selectedList);
      const contentListManagementApi = TestBed.inject(ContentListManagementApiService);
      contentListManagementApi.lists$ = of(lists);

      initComponent();
      component.setupBreadCrumbs();

      expect(component.breadCrumbs).toEqual([
        { name: 'Parent List 2', path: null },
        { name: 'Parent List 1', path: null },
        { name: 'Selected List', path: null },
      ]);
    });

    it('should set up the breadcrumbs correctly when selectedList has no parent', () => {
      const selectedList = { id: '1', parentId: null, description: 'Selected List' } as ContentList;
      const lists = [selectedList];

      const assembliesFacade = TestBed.inject(AssembliesFacade);
      assembliesFacade.selectedList$ = of(selectedList);
      const contentListManagementApi = TestBed.inject(ContentListManagementApiService);
      contentListManagementApi.lists$ = of(lists);

      initComponent();
      component.setupBreadCrumbs();

      expect(component.breadCrumbs).toEqual([{ name: 'Selected List', path: null }]);
    });

    it('should set up the breadcrumbs correctly when parentList is not found', () => {
      const selectedList = { id: '1', parentId: '2', description: 'Selected List' } as ContentList;
      const lists = [selectedList];

      const assembliesFacade = TestBed.inject(AssembliesFacade);
      assembliesFacade.selectedList$ = of(selectedList);
      const contentListManagementApi = TestBed.inject(ContentListManagementApiService);
      contentListManagementApi.lists$ = of(lists);

      initComponent();
      component.setupBreadCrumbs();

      expect(component.breadCrumbs).toEqual([{ name: 'Selected List', path: null }]);
    });
  });

  describe('onChangeAssemblyDetails', () => {
    let assemblyItems: AssemblyItemUi[];
    beforeEach(() => {
      assemblyItems = [
        {
          id: '1',
          quantity: 2,
          source: ItemSourceType.Topaz,
          sourceId: '23',
          labor: 1,
          price: 3,
          size: '1/2',
          itemDescription: 'description',
          calculationBase: CalculationBaseType.Count,
        } as AssemblyItemUi,
      ];
      initComponent();
      component.assemblyItems = assemblyItems;
      component.hasItems = true;
    });

    it('should set isAssemblyValid on true if name is valid', () => {
      const assemblyName = 'name';

      component.onChangeAssemblyDetails({
        assemblyName: assemblyName,
        takeoffTypeCount: true,
        takeoffTypeLength: false,
      });

      expect(component.isAssemblyValid).toBeTruthy();
      expect(component.assemblyName).toEqual(assemblyName);
    });

    it('should not update the assembly name if the assembly name was null and is passed undefined', () => {
      component.assemblyName = null;

      component.onChangeAssemblyDetails({ assemblyName: undefined, takeoffTypeCount: true, takeoffTypeLength: false });

      expect(component.assemblyName).toEqual(null);
    });

    it('should not update the assembly name if the assembly name was undefined and is passed null', () => {
      component.assemblyName = undefined;

      component.onChangeAssemblyDetails({ assemblyName: null, takeoffTypeCount: true, takeoffTypeLength: false });

      expect(component.assemblyName).toEqual(undefined);
    });

    ['', '  '].forEach((name) => {
      it(`should set isAssemblyValid on false if name is ${JSON.stringify(name)}`, () => {
        component.assemblyName = 'test';
        const assemblyName = name;
        component.onChangeAssemblyDetails({ assemblyName: assemblyName });

        expect(component.isAssemblyValid).toBeFalsy();
        expect(component.assemblyName).toEqual(assemblyName);
      });
    });

    it('should update the assembly type if the takeoffTypeCount and takeoffTypeLength are defined', () => {
      component.assemblyType = AssemblyType.Length;

      component.onChangeAssemblyDetails({ assemblyName: '', takeoffTypeCount: true, takeoffTypeLength: false });

      expect(component.assemblyType).toEqual(AssemblyType.Count);
    });

    it('should not update the assembly type if the takeoffTypeCount and takeoffTypeLength are undefined', () => {
      component.assemblyType = AssemblyType.Length;

      component.onChangeAssemblyDetails({
        assemblyName: '',
        takeoffTypeCount: undefined,
        takeoffTypeLength: undefined,
      });

      expect(component.assemblyType).toEqual(AssemblyType.Length);
    });

    it('should update key when key is provided in event', () => {
      component.key = undefined;

      component.onChangeAssemblyDetails({
        assemblyName: 'test',
        key: 'newKey',
        takeoffTypeCount: true,
        takeoffTypeLength: false,
      });

      expect(component.key).toEqual('newKey');
    });

    it('should not update key when key is undefined in event', () => {
      component.key = 'existingKey';

      component.onChangeAssemblyDetails({
        assemblyName: 'test',
        key: undefined,
        takeoffTypeCount: true,
        takeoffTypeLength: false,
      });

      expect(component.key).toEqual('existingKey');
    });
  });

  describe('onSaveAssembly', () => {
    it(`should call saveAssembly with pending data if isTruEst_Designations is false `, async () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_Designations') {
          return signal(false);
        }
      });
      const assembly = { description: 'AssemblyName' } as Assembly;
      const assemblyItems = [
        {
          id: '1',
          quantity: 2,
          source: ItemSourceType.Topaz,
          sourceId: '23',
          labor: 1,
          price: 3,
          size: '1/2',
          itemDescription: 'description',
          calculationBase: CalculationBaseType.Count,
        } as AssemblyItemUi,
      ];

      assembliesFacade.selectedAssembly$ = of(assembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      const saveAssemblySpy = jest.spyOn(assembliesFacade, 'saveAssembly');

      const toastService: ToastService = TestBed.inject(ToastService);
      toastService.error = jest.fn();

      //configure datagrid mock
      const dataGrid = {
        hasEditData: jest.fn().mockReturnValueOnce(true).mockReturnValueOnce(false),
        saveEditData: jest.fn().mockResolvedValue(undefined),
      } as any;

      initComponent();

      component.assemblyCategory = AssemblyCategory.Designation;
      component.assemblyType = AssemblyType.LengthAndCount;
      component.assemblyDetails = TestBed.createComponent(AssemblyDetailsComponent).componentInstance;
      component.assemblyDetails = <any>{
        assemblyDetailsGrid: {
          mepGrid: {
            dxGrid: {
              instance: dataGrid,
            },
          },
        },
      };

      await component.onSaveAssembly();

      expect(dataGrid.hasEditData).toHaveBeenCalled();
      expect(dataGrid.saveEditData).toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledTimes(0);
      expect(saveAssemblySpy).toHaveBeenCalledWith(
        assembly.description,
        assemblyItems,
        AssemblyCategory.Designation,
        AssemblyType.LengthAndCount
      );
    });

    it(`should call updateAssembly with pending data if isTruEst_Designations is true `, async () => {
      const guid = Guid.create();
      jest.spyOn(Guid, 'create').mockReturnValue(guid);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_Designations') {
          return signal(true);
        }
      });

      const assembly = { description: 'AssemblyName', key: 'A1', id: '1234567' } as Assembly;
      const assemblyItems = [
        {
          id: '1',
          quantity: 2,
          source: ItemSourceType.Topaz,
          sourceId: '23',
          labor: 1,
          price: 3,
          size: '1/2',
          itemDescription: 'description',
          calculationBase: CalculationBaseType.Count,
        } as AssemblyItemUi,
      ];

      assembliesFacade.selectedAssembly$ = of(assembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      const saveAssemblySpy = jest.spyOn(assembliesFacade, 'updateAssembly');

      const toastService: ToastService = TestBed.inject(ToastService);
      toastService.error = jest.fn();

      //configure datagrid mock
      const dataGrid = {
        hasEditData: jest.fn().mockReturnValueOnce(true).mockReturnValueOnce(false),
        saveEditData: jest.fn().mockResolvedValue(undefined),
      } as any;

      initComponent();

      component.assemblyCategory = AssemblyCategory.Designation;
      component.assemblyType = AssemblyType.LengthAndCount;
      component.assemblyDetails = TestBed.createComponent(AssemblyDetailsComponent).componentInstance;
      component.assemblyDetails = <any>{
        assemblyDetailsGrid: {
          mepGrid: {
            dxGrid: {
              instance: dataGrid,
            },
          },
        },
      };

      const expectedAssembly = {
        name: assembly.description,
        key: assembly.key,
        assemblyItems: assemblyItems,
        assemblyCategory: AssemblyCategory.Designation,
        assemblyType: AssemblyType.LengthAndCount,
        transactionId: guid.toString(),
        assemblyId: '1234567',
      };

      await component.onSaveAssembly();

      expect(dataGrid.hasEditData).toHaveBeenCalled();
      expect(dataGrid.saveEditData).toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledTimes(0);
      expect(saveAssemblySpy).toHaveBeenCalledWith(expectedAssembly);
    });

    it(`should call createAssemblyUsingOrchestration with pending data if isTruEst_Designations is true and is a new assembly`, async () => {
      const guid = Guid.create();
      jest.spyOn(Guid, 'create').mockReturnValue(guid);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_Designations') {
          return signal(true);
        }
      });

      const assembly = null;
      const assemblyItems = [
        {
          id: '1',
          quantity: 2,
          source: ItemSourceType.Topaz,
          sourceId: '23',
          labor: 1,
          price: 3,
          size: '1/2',
          itemDescription: 'description',
          calculationBase: CalculationBaseType.Count,
        } as AssemblyItemUi,
      ];

      assembliesFacade.selectedAssembly$ = of(assembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      const saveAssemblySpy = jest.spyOn(assembliesFacade, 'createAssemblyUsingOrchestration');

      const toastService: ToastService = TestBed.inject(ToastService);
      toastService.error = jest.fn();

      //configure datagrid mock
      const dataGrid = {
        hasEditData: jest.fn().mockReturnValueOnce(true).mockReturnValueOnce(false),
        saveEditData: jest.fn().mockResolvedValue(undefined),
      } as any;

      initComponent();
      component.assemblyName = 'Dummy name';
      component.key = 'A1';
      component.assemblyCategory = AssemblyCategory.Designation;
      component.assemblyType = AssemblyType.LengthAndCount;
      component.assemblyDetails = TestBed.createComponent(AssemblyDetailsComponent).componentInstance;
      component.assemblyDetails = <any>{
        assemblyDetailsGrid: {
          mepGrid: {
            dxGrid: {
              instance: dataGrid,
            },
          },
        },
      };

      const expectedAssembly = {
        name: 'Dummy name',
        key: 'A1',
        assemblyItems: assemblyItems,
        assemblyCategory: AssemblyCategory.Designation,
        assemblyType: AssemblyType.LengthAndCount,
        transactionId: guid.toString(),
      };

      await component.onSaveAssembly();

      expect(dataGrid.hasEditData).toHaveBeenCalled();
      expect(dataGrid.saveEditData).toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledTimes(0);
      expect(saveAssemblySpy).toHaveBeenCalledWith(expectedAssembly);
    });

    it('should call saveAssembly with pending data', async () => {
      const assembly = { description: 'AssemblyName' } as Assembly;
      const assemblyItems = [
        {
          id: '1',
          quantity: 2,
          source: ItemSourceType.Topaz,
          sourceId: '23',
          labor: 1,
          price: 3,
          size: '1/2',
          itemDescription: 'description',
          calculationBase: CalculationBaseType.Count,
        } as AssemblyItemUi,
      ];

      assembliesFacade.selectedAssembly$ = of(assembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      const saveAssemblySpy = jest.spyOn(assembliesFacade, 'saveAssembly');

      const toastService: ToastService = TestBed.inject(ToastService);
      toastService.error = jest.fn();

      //configure datagrid mock
      const dataGrid = {
        hasEditData: jest.fn().mockReturnValueOnce(true).mockReturnValueOnce(false),
        saveEditData: jest.fn().mockResolvedValue(undefined),
      } as any;

      initComponent();

      component.assemblyCategory = AssemblyCategory.Assembly;
      component.assemblyType = AssemblyType.LengthAndCount;
      component.assemblyDetails = TestBed.createComponent(AssemblyDetailsComponent).componentInstance;
      component.assemblyDetails = <any>{
        assemblyDetailsGrid: {
          mepGrid: {
            dxGrid: {
              instance: dataGrid,
            },
          },
        },
      };

      await component.onSaveAssembly();

      expect(dataGrid.hasEditData).toHaveBeenCalled();
      expect(dataGrid.saveEditData).toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledTimes(0);
      expect(saveAssemblySpy).toHaveBeenCalledWith(
        assembly.description,
        assemblyItems,
        AssemblyCategory.Assembly,
        AssemblyType.LengthAndCount
      );
    });

    it('should call saveNewAssembly with pending data', async () => {
      const assembly = null;
      const assemblyItems = [
        {
          id: '1',
          quantity: 2,
          source: ItemSourceType.Topaz,
          sourceId: '23',
          labor: 1,
          price: 3,
          size: '1/2',
          itemDescription: 'description',
          calculationBase: CalculationBaseType.Count,
        } as AssemblyItemUi,
      ];

      assembliesFacade.selectedAssembly$ = of(assembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      const saveNewAssemblySpy = jest.spyOn(assembliesFacade, 'saveNewAssembly');

      const toastService: ToastService = TestBed.inject(ToastService);
      toastService.error = jest.fn();

      //configure datagrid mock
      const dataGrid = {
        hasEditData: jest.fn().mockReturnValueOnce(true).mockReturnValueOnce(false),
        saveEditData: jest.fn().mockResolvedValue(undefined),
      } as any;

      initComponent();
      component.assemblyCategory = AssemblyCategory.Designation;
      component.assemblyType = AssemblyType.LengthAndCount;
      component.assemblyName = 'Dummy name';
      component.assemblyDetails = TestBed.createComponent(AssemblyDetailsComponent).componentInstance;
      component.assemblyDetails = <any>{
        assemblyDetailsGrid: {
          mepGrid: {
            dxGrid: {
              instance: dataGrid,
            },
          },
        },
      };

      await component.onSaveAssembly();

      expect(dataGrid.hasEditData).toHaveBeenCalled();
      expect(dataGrid.saveEditData).toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledTimes(0);
      expect(saveNewAssemblySpy).toHaveBeenCalledWith(
        'Dummy name',
        AssemblyCategory.Designation,
        assemblyItems,
        AssemblyType.LengthAndCount
      );
    });

    it('should not call saveAssembly with INVALID pending data', async () => {
      const assembly = { description: 'AssemblyName' } as Assembly;
      const assemblyItems = [
        {
          id: '1',
          quantity: 2,
          source: ItemSourceType.Topaz,
          sourceId: '23',
          labor: 1,
          price: 3,
          size: '1/2',
          itemDescription: 'description',
          calculationBase: CalculationBaseType.Count,
        } as AssemblyItemUi,
      ];

      assembliesFacade.selectedAssembly$ = of(assembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      const saveAssemblySpy = jest.spyOn(assembliesFacade, 'saveAssembly');

      const toastService: ToastService = TestBed.inject(ToastService);
      toastService.error = jest.fn();

      //configure datagrid mock
      const dataGrid = {
        hasEditData: jest.fn().mockReturnValueOnce(true).mockReturnValueOnce(true),
        saveEditData: jest.fn().mockResolvedValue(undefined),
      } as any;

      initComponent();

      component.assemblyDetails = TestBed.createComponent(AssemblyDetailsComponent).componentInstance;
      component.assemblyDetails = <any>{
        assemblyDetailsGrid: {
          mepGrid: {
            dxGrid: {
              instance: dataGrid,
            },
          },
        },
      };

      await component.onSaveAssembly();

      expect(dataGrid.hasEditData).toHaveBeenCalled();
      expect(dataGrid.saveEditData).toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledTimes(1);
      expect(saveAssemblySpy).toHaveBeenCalledTimes(0);
    });

    it('should call saveAssembly with NO pending data', async () => {
      const assembly = { description: 'AssemblyName' } as Assembly;
      const assemblyItems = [
        {
          id: '1',
          quantity: 2,
          source: ItemSourceType.Topaz,
          sourceId: '23',
          labor: 1,
          price: 3,
          size: '1/2',
          itemDescription: 'description',
          calculationBase: CalculationBaseType.Count,
        } as AssemblyItemUi,
      ];

      assembliesFacade.selectedAssembly$ = of(assembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      const saveAssemblySpy = jest.spyOn(assembliesFacade, 'saveAssembly');

      const toastService: ToastService = TestBed.inject(ToastService);
      toastService.error = jest.fn();

      //configure datagrid mock
      const dataGrid = {
        hasEditData: jest.fn().mockReturnValue(false),
      } as any;

      initComponent();

      component.assemblyCategory = AssemblyCategory.Assembly;
      component.assemblyType = AssemblyType.LengthAndCount;
      component.assemblyDetails = TestBed.createComponent(AssemblyDetailsComponent).componentInstance;
      component.assemblyDetails = <any>{
        assemblyDetailsGrid: {
          mepGrid: {
            dxGrid: {
              instance: dataGrid,
            },
          },
        },
      };

      await component.onSaveAssembly();

      expect(dataGrid.hasEditData).toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledTimes(0);
      expect(saveAssemblySpy).toHaveBeenCalledWith(
        assembly.description,
        assemblyItems,
        AssemblyCategory.Assembly,
        AssemblyType.LengthAndCount
      );
    });

    it('should call saveAssembly with NO pending data', async () => {
      const assembly = null;
      const assemblyItems = [
        {
          id: '1',
          quantity: 2,
          source: ItemSourceType.Topaz,
          sourceId: '23',
          labor: 1,
          price: 3,
          size: '1/2',
          itemDescription: 'description',
          calculationBase: CalculationBaseType.Count,
        } as AssemblyItemUi,
      ];

      assembliesFacade.selectedAssembly$ = of(assembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      const saveNewAssemblySpy = jest.spyOn(assembliesFacade, 'saveNewAssembly');

      const toastService: ToastService = TestBed.inject(ToastService);
      toastService.error = jest.fn();

      //configure datagrid mock
      const dataGrid = {
        hasEditData: jest.fn().mockReturnValue(false),
      } as any;

      initComponent();
      component.assemblyCategory = AssemblyCategory.Designation;
      component.assemblyType = AssemblyType.LengthAndCount;
      component.assemblyDetails = TestBed.createComponent(AssemblyDetailsComponent).componentInstance;
      component.assemblyDetails = <any>{
        assemblyDetailsGrid: {
          mepGrid: {
            dxGrid: {
              instance: dataGrid,
            },
          },
        },
      };
      fixture.detectChanges();

      await component.onSaveAssembly();

      expect(dataGrid.hasEditData).toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledTimes(0);
      expect(saveNewAssemblySpy).toHaveBeenCalledWith(
        undefined,
        AssemblyCategory.Designation,
        assemblyItems,
        AssemblyType.LengthAndCount
      );
    });
  });

  describe('deleteAllSchedules', () => {
    const assemblyItems: AssemblyItemUi[] = [
      {
        id: '1',
        quantity: 2,
        source: ItemSourceType.Topaz,
        sourceId: '23',
        labor: 1,
        price: 3,
        size: '1/2',
        itemDescription: 'description',
        calculationBase: CalculationBaseType.Count,
      } as AssemblyItemUi,
    ];

    const dataGrid = () =>
      ({
        hasEditData: jest.fn().mockReturnValue(false),
      }) as any;

    beforeEach(() => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_Designations') {
          return signal(true);
        }
      });
    });

    it('should call deleteAllSchedules after updateAssembly when isTruEst_Designations is true', async () => {
      assembliesFacade.selectedAssembly$ = of({ description: 'AssemblyName', key: 'A1', id: '1234' } as Assembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);
      jest.spyOn(assembliesFacade, 'updateAssembly').mockImplementation(jest.fn());

      initComponent();
      component.assemblyCategory = AssemblyCategory.Designation;
      component.assemblyType = AssemblyType.Count;
      component.assemblyDetails = <any>{
        assemblyDetailsGrid: { mepGrid: { dxGrid: { instance: dataGrid() } } },
      };

      await component.onSaveAssembly();

      expect(schedulesApi.deleteAllSchedules).toHaveBeenCalled();
    });

    it('should call deleteAllSchedules after createAssemblyUsingOrchestration when isTruEst_Designations is true and is a new assembly', async () => {
      assembliesFacade.selectedAssembly$ = of(null);
      assembliesFacade.assemblyItems$ = of(assemblyItems);
      jest.spyOn(assembliesFacade, 'createAssemblyUsingOrchestration').mockImplementation(jest.fn());

      initComponent();
      component.assemblyName = 'New Assembly';
      component.key = 'B2';
      component.assemblyCategory = AssemblyCategory.Designation;
      component.assemblyType = AssemblyType.Count;
      component.assemblyDetails = <any>{
        assemblyDetailsGrid: { mepGrid: { dxGrid: { instance: dataGrid() } } },
      };

      await component.onSaveAssembly();

      expect(schedulesApi.deleteAllSchedules).toHaveBeenCalled();
    });

    it('should NOT call deleteAllSchedules when isTruEst_Designations is false', async () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(false));
      assembliesFacade.selectedAssembly$ = of({ description: 'AssemblyName' } as Assembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);
      jest.spyOn(assembliesFacade, 'saveAssembly').mockImplementation(jest.fn());

      initComponent();
      component.assemblyCategory = AssemblyCategory.Assembly;
      component.assemblyType = AssemblyType.Count;
      component.assemblyDetails = <any>{
        assemblyDetailsGrid: { mepGrid: { dxGrid: { instance: dataGrid() } } },
      };

      await component.onSaveAssembly();

      expect(schedulesApi.deleteAllSchedules).not.toHaveBeenCalled();
    });
  });

  describe('onCloseAssembly', () => {
    it('should navigate to ASSEMBLIES when there are no unsaved changes', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      const items = [{ id: '1', itemDescription: 'Item 1' } as AssemblyItemUi];
      const assembly = { description: 'AssemblyName' } as Assembly;

      assembliesFacade.assemblyItems$ = of(items);
      assembliesFacade.trackingAssemblyItems$ = of(items);
      assembliesFacade.selectedAssembly$ = of(assembly);

      initComponent();

      const dataGrid = {
        hasEditData: jest.fn().mockReturnValue(false),
      } as any;

      component.assemblyDetails = TestBed.createComponent(AssemblyDetailsComponent).componentInstance;
      component.assemblyDetails = <any>{
        assemblyDetailsGrid: {
          mepGrid: {
            dxGrid: {
              instance: dataGrid,
            },
          },
        },
      };

      component.onCloseAssembly();
      const canDeactivate = component.canDeactivate();

      expect(canDeactivate).toBe(true);
      expect(routerSpy).toHaveBeenCalledWith([ROUTE_PATHS.ASSEMBLIES]);
    });

    it('should navigate to DESIGNATIONS when there are no unsaved changes and the assemblyCategory is designation', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      const items = [{ id: '1', itemDescription: 'Item 1' } as AssemblyItemUi];
      const assembly = { description: 'AssemblyName' } as Assembly;

      assembliesFacade.assemblyItems$ = of(items);
      assembliesFacade.trackingAssemblyItems$ = of(items);
      assembliesFacade.selectedAssembly$ = of(assembly);

      initComponent();
      component.assemblyCategory = AssemblyCategory.Designation;

      const dataGrid = {
        hasEditData: jest.fn().mockReturnValue(false),
      } as any;

      component.assemblyDetails = TestBed.createComponent(AssemblyDetailsComponent).componentInstance;
      component.assemblyDetails = <any>{
        assemblyDetailsGrid: {
          mepGrid: {
            dxGrid: {
              instance: dataGrid,
            },
          },
        },
      };

      component.onCloseAssembly();
      const canDeactivate = component.canDeactivate();

      expect(canDeactivate).toBe(true);
      expect(routerSpy).toHaveBeenCalledWith([ROUTE_PATHS.DESIGNATIONS]);
    });

    it('should show dialog and navigate to ASSEMBLIES when there are unsaved changes and user chooses to leave', fakeAsync((
      done
    ) => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      const trackingItems = [{ id: '1', itemDescription: 'Item 1', quantity: 1.0 } as AssemblyItemUi];
      const items = [{ id: '1', itemDescription: 'Item 2', quantity: 2.0 } as AssemblyItemUi];
      const assembly = { description: 'AssemblyName' } as Assembly;

      assembliesFacade.trackingAssemblyItems$ = of(trackingItems);
      assembliesFacade.assemblyItems$ = of(items);
      assembliesFacade.selectedAssembly$ = of(assembly);
      initComponent();

      const dataGrid = {
        hasEditData: jest.fn().mockReturnValue(false),
      } as any;

      component.assemblyDetails = TestBed.createComponent(AssemblyDetailsComponent).componentInstance;
      component.assemblyDetails = <any>{
        assemblyDetailsGrid: {
          mepGrid: {
            dxGrid: {
              instance: dataGrid,
            },
          },
        },
      };

      component.leaveDialog = {
        afterClosed$: of(true),
      };

      component.assemblyName = 'ModifiedAssemblyName';
      fixture.detectChanges();

      routerSpy.mockClear();

      component.onCloseAssembly();
      const result$ = component.canDeactivate() as Observable<boolean>;
      flush();
      result$.subscribe((result) => {
        expect(result).toBe(false);
        expect(routerSpy).toHaveBeenCalledWith([ROUTE_PATHS.ASSEMBLIES]);
        expect(component.leaveDialog).toBe(true);
        done();
      });
    }));

    it('should show dialog and navigate to ASSEMBLIES when there are pending changes and user chooses to leave', fakeAsync((
      done
    ) => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      const items = [{ id: '1', itemDescription: 'Item 1' } as AssemblyItemUi];
      const assembly = { description: 'AssemblyName' } as Assembly;

      assembliesFacade.assemblyItems$ = of(items);
      assembliesFacade.trackingAssemblyItems$ = of(items);
      assembliesFacade.selectedAssembly$ = of(assembly);

      initComponent();

      const dataGrid = {
        hasEditData: jest.fn().mockReturnValue(true),
      } as any;

      component.assemblyDetails = TestBed.createComponent(AssemblyDetailsComponent).componentInstance;
      component.assemblyDetails = <any>{
        assemblyDetailsGrid: {
          mepGrid: {
            dxGrid: {
              instance: dataGrid,
            },
          },
        },
      };

      component.leaveDialog = {
        afterClosed$: of(true),
      };
      component.assemblyName = 'ModifiedAssemblyName';
      fixture.detectChanges();

      routerSpy.mockClear();

      component.onCloseAssembly();
      const result$ = component.canDeactivate() as Observable<boolean>;
      flush();
      result$.subscribe((result) => {
        expect(result).toBe(true);
        expect(routerSpy).toHaveBeenCalledWith([ROUTE_PATHS.ASSEMBLIES]);
        expect(component.leaveDialog).toBe(null);
        done();
      });
    }));

    it('should show dialog and stay on the current page when there are unsaved changes and user chooses to stay', fakeAsync((
      done
    ) => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      const trackingItems = [{ id: '1', itemDescription: 'Item 1', quantity: 1.0 } as AssemblyItemUi];
      const items = [{ id: '1', itemDescription: 'Item 2', quantity: 2.0 } as AssemblyItemUi];
      const assembly = { description: 'AssemblyName' } as Assembly;

      assembliesFacade.trackingAssemblyItems$ = of(trackingItems);
      assembliesFacade.assemblyItems$ = of(items);
      assembliesFacade.selectedAssembly$ = of(assembly);

      initComponent();

      const dataGrid = {
        hasEditData: jest.fn().mockReturnValue(true),
      } as any;

      component.assemblyDetails = TestBed.createComponent(AssemblyDetailsComponent).componentInstance;
      component.assemblyDetails = <any>{
        assemblyDetailsGrid: {
          mepGrid: {
            dxGrid: {
              instance: dataGrid,
            },
          },
        },
      };

      const dialogSpy = jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({
        afterClosed$: of(false),
      });

      component.assemblyName = 'ModifiedAssemblyName';

      routerSpy.mockClear();

      component.onCloseAssembly();
      const result$ = component.canDeactivate() as Observable<boolean>;
      flush();
      result$.subscribe((result) => {
        expect(result).toBe(false);
        expect(routerSpy).toHaveBeenCalledTimes(0);
        expect(dialogSpy).toHaveBeenCalledTimes(1);
        expect(component.leaveDialog).toBe(null);
        done();
      });
    }));
  });
  describe('set of tooltipKeys', () => {
    it('should return disabledSaveButtonAbsoluteTooltip when allAssemblyItemsAbsolute is true', () => {
      const assemblyItem = {
        id: '1',
        quantity: 2,
        source: ItemSourceType.Topaz,
        sourceId: '23',
        labor: 1,
        price: 3,
        size: '1/2',
        itemDescription: 'description',
        calculationBase: CalculationBaseType.Absolute,
      } as AssemblyItemUi;

      const assemblyItems = new Array(20).fill({}).map(() => ({ ...assemblyItem }));
      initComponent();
      component.assemblyItems = assemblyItems;
      component.hasItems = true;
      component.assemblyName = 'Test ';
      component.onValidateAssembly(true);
      expect(component.saveButtonTooltipEntries).toEqual([
        { key: 'disabledSaveButtonAbsoluteTooltip', value: undefined },
      ]);
    });

    [
      { assemblyCategory: AssemblyCategory.Assembly, expectedKey: 'disabledSaveButtonTooltip' },
      { assemblyCategory: AssemblyCategory.Designation, expectedKey: 'disabledDesignationSaveButtonTooltip' },
    ].forEach((testCase) => {
      it('should return disabled save button tooltip when assemblyItems is empty or assemblyName is empty or only contains whitespace', () => {
        initComponent();
        component.assemblyCategory = testCase.assemblyCategory;
        component.assemblyItems = [];
        component.hasItems = false;
        component.assemblyName = '';
        component.assemblyType = AssemblyType.Count;
        component.onValidateAssembly(true);
        expect(component.saveButtonTooltipEntries).toEqual([{ key: testCase.expectedKey, value: undefined }]);
      });
    });

    it('should set disabled designation save button tooltip when assembly type is not set and is a designation', () => {
      initComponent();
      component.assemblyCategory = AssemblyCategory.Designation;
      component.assemblyItems = [<any>{ id: '1234' }];
      component.hasItems = true;
      component.assemblyName = 'Test';
      component.assemblyType = null;
      component.onValidateAssembly(true);
      expect(component.saveButtonTooltipEntries).toEqual([
        { key: 'disabledDesignationSaveButtonTooltip', value: undefined },
      ]);
    });

    it('should set disabled designation save button tooltip when designation has take off type validation errors', () => {
      initComponent();
      component.assemblyCategory = AssemblyCategory.Designation;
      component.takeOffTypeValidationError = 'error';
      component.onValidateAssembly(true);
      expect(component.saveButtonTooltipEntries).toEqual([
        { key: 'disabledDesignationSaveButtonTooltip', value: undefined },
      ]);
    });

    it('should return disabledSaveButtonLimitTooltip when assemblyItems length is greater than itemsLimit', () => {
      initComponent();
      component.assemblyName = 'Test ';
      const assemblyItem = {
        id: '1',
        quantity: 2,
        source: ItemSourceType.Topaz,
        sourceId: '23',
        labor: 1,
        price: 3,
        size: '1/2',
        itemDescription: 'description',
        calculationBase: CalculationBaseType.Count,
      } as AssemblyItemUi;
      component.assemblyItems = new Array(102).fill({}).map(() => ({ ...assemblyItem }));
      component.hasItems = true;
      component.onValidateAssembly(true);
      expect(component.saveButtonTooltipEntries[0].key).toEqual('disabledSaveButtonLimitTooltip');
      expect(component.saveButtonTooltipEntries[0].value).toEqual({ limit: 100 });
    });

    it('should return disabledSaveButtonDefaultTooltip when no other conditions are met', () => {
      component.assemblyItems = [
        {
          id: '1',
          quantity: 2,
          source: ItemSourceType.Topaz,
          sourceId: '23',
          labor: 1,
          price: 3,
          size: '1/2',
          itemDescription: 'description',
          calculationBase: CalculationBaseType.Count,
        } as AssemblyItemUi,
      ];
      component.assemblyName = 'test';
      component.onValidateAssembly(true);
      expect(component.saveButtonTooltipEntries).toEqual([
        { key: 'disabledSaveButtonDefaultTooltip', value: undefined },
      ]);
    });

    it('should return disabledSaveButtonDefaultTooltip when all condition are meet', () => {
      const assemblyItem = {
        id: '1',
        quantity: 2,
        source: ItemSourceType.Topaz,
        sourceId: '23',
        labor: 1,
        price: 3,
        size: '1/2',
        itemDescription: 'description',
        calculationBase: CalculationBaseType.Absolute,
      } as AssemblyItemUi;
      initComponent();
      component.assemblyItems = new Array(102).fill({}).map(() => ({ ...assemblyItem }));
      component.assemblyName = '   ';
      component.hasItems = true;
      component.onValidateAssembly(true);
      expect(component.saveButtonTooltipEntries).toEqual([
        { key: 'disabledSaveButtonAbsoluteTooltip', value: undefined },
        { key: 'disabledSaveButtonTooltip', value: undefined },
        { key: 'disabledSaveButtonLimitTooltip', value: { limit: 100 } },
      ]);
    });
  });
  it('should set isSpinnerVisible from assembliesFacade.isSpinnerVisible$', () => {
    initComponent();
    component.isSpinnerVisible$ = of(false);
    assembliesFacade.isSpinnerVisible$ = of(true);
    component.ngOnInit();

    const result = [];
    component.isSpinnerVisible$.subscribe((isSpinnerVisible) => {
      result.push(isSpinnerVisible);
    });
    expect(result[0]).toEqual(true);
  });

  describe('onDragEnd', () => {
    it('should call save splitter configuration from assemblies facade when COLUMN size was changed', () => {
      const e = {
        gutterNum: 1,
        sizes: [66, 33],
      };
      const expected: SplitterConfig = {
        name: 'AssemblyBuilder',
        columns: [
          {
            size: 66,
            minSize: 25,
            rows: [],
          },
          {
            size: 33,
            minSize: 25,
            rows: [
              {
                size: 50,
                minSize: 25,
              },
              { size: 50, minSize: 25 },
            ],
          },
        ],
      };

      jest.spyOn(assembliesFacade, 'saveSplitterConfiguration');

      initComponent();
      component.onDragEnd(-1, e);

      expect(assembliesFacade.saveSplitterConfiguration).toHaveBeenCalledWith(expected);
    });

    it('should call save splitter configuration from assemblies facade when ROW size was changed', () => {
      const e = {
        gutterNum: 1,
        sizes: [66, 33],
      };
      const expected: SplitterConfig = {
        name: 'AssemblyBuilder',
        columns: [
          {
            size: 25,
            minSize: 25,
            rows: [],
          },
          {
            size: 75,
            minSize: 25,
            rows: [
              {
                size: 66,
                minSize: 25,
              },
              { size: 33, minSize: 25 },
            ],
          },
        ],
      };

      jest.spyOn(assembliesFacade, 'saveSplitterConfiguration');

      initComponent();
      component.onDragEnd(1, e);

      expect(assembliesFacade.saveSplitterConfiguration).toHaveBeenCalledWith(expected);
    });
  });

  describe('expandArea', () => {
    it('should do nothing if the area is already expanded', () => {
      jest.spyOn(assembliesFacade, 'saveSplitterConfiguration');
      initComponent();
      component.config.columns[CONTENT_DETAIL_AREA_INDEX].size = MAX_AREA_SIZE;
      component.config.columns[CONTENT_SEARCH_AREA_INDEX].size = MIN_AREA_SIZE;

      component.expandArea();

      expect(component.config.columns[CONTENT_DETAIL_AREA_INDEX].size).toEqual(MAX_AREA_SIZE);
      expect(component.config.columns[CONTENT_SEARCH_AREA_INDEX].size).toEqual(MIN_AREA_SIZE);
      expect(assembliesFacade.saveSplitterConfiguration).not.toHaveBeenCalled();
    });

    it('should set sizeBeforeCollapse if the area is not already expanded', () => {
      const previousAssemblyDetailSize = 25;
      const previousContentSearchSize = 75;
      initComponent();

      component.expandArea();

      expect(component.config.columns[CONTENT_DETAIL_AREA_INDEX].sizeBeforeCollapse).toEqual(
        previousAssemblyDetailSize
      );
      expect(component.config.columns[CONTENT_SEARCH_AREA_INDEX].sizeBeforeCollapse).toEqual(previousContentSearchSize);
    });

    it('should set size for the spliter areas if the area is not already expanded', () => {
      initComponent();

      component.expandArea();

      expect(component.config.columns[CONTENT_DETAIL_AREA_INDEX].size).toEqual(MAX_AREA_SIZE);
      expect(component.config.columns[CONTENT_SEARCH_AREA_INDEX].size).toEqual(MIN_AREA_SIZE);
    });

    it('should save the spliter configuration if the area is not already expanded', () => {
      const expectedSpliterConfig: SplitterConfig = {
        name: 'AssemblyBuilder',
        columns: [
          {
            size: 100,
            minSize: 25,
            rows: [],
            sizeBeforeCollapse: 25,
          },
          {
            size: 0,
            minSize: 25,
            rows: [
              {
                size: 50,
                minSize: 25,
              },
              { size: 50, minSize: 25 },
            ],
            sizeBeforeCollapse: 75,
          },
        ],
      };
      jest.spyOn(assembliesFacade, 'saveSplitterConfiguration');
      initComponent();

      component.expandArea();

      expect(assembliesFacade.saveSplitterConfiguration).toHaveBeenCalledWith(expectedSpliterConfig);
    });
  });

  describe('collapseArea', () => {
    it('should do nothing if area is not already expanded', () => {
      const assemblyDetailSize = 25;
      const contentSearchSize = 75;
      jest.spyOn(assembliesFacade, 'saveSplitterConfiguration');
      initComponent();
      component.config.columns[CONTENT_DETAIL_AREA_INDEX].size = assemblyDetailSize;
      component.config.columns[CONTENT_SEARCH_AREA_INDEX].size = contentSearchSize;

      component.collapseArea();

      expect(component.config.columns[CONTENT_DETAIL_AREA_INDEX].size).toEqual(assemblyDetailSize);
      expect(component.config.columns[CONTENT_SEARCH_AREA_INDEX].size).toEqual(contentSearchSize);
      expect(assembliesFacade.saveSplitterConfiguration).not.toHaveBeenCalled();
    });

    it('should set size for areas to prevoius value if area is already expanded', () => {
      const assemblyDetailSize = 25;
      const contentSearchSize = 75;
      initComponent();
      component.config.columns[CONTENT_DETAIL_AREA_INDEX].size = MAX_AREA_SIZE;
      component.config.columns[CONTENT_SEARCH_AREA_INDEX].size = MIN_AREA_SIZE;
      component.config.columns[CONTENT_DETAIL_AREA_INDEX].sizeBeforeCollapse = assemblyDetailSize;
      component.config.columns[CONTENT_SEARCH_AREA_INDEX].sizeBeforeCollapse = contentSearchSize;

      component.collapseArea();

      expect(component.config.columns[CONTENT_DETAIL_AREA_INDEX].size).toEqual(assemblyDetailSize);
      expect(component.config.columns[CONTENT_SEARCH_AREA_INDEX].size).toEqual(contentSearchSize);
    });

    it('should save the spliter configuration if area is already expanded', () => {
      const assemblyDetailSize = 25;
      const contentSearchSize = 75;
      const expectedSpliterConfig: SplitterConfig = {
        name: 'AssemblyBuilder',
        columns: [
          {
            size: 25,
            minSize: 25,
            rows: [],
            sizeBeforeCollapse: 25,
          },
          {
            size: 75,
            minSize: 25,
            rows: [
              {
                size: 50,
                minSize: 25,
              },
              { size: 50, minSize: 25 },
            ],
            sizeBeforeCollapse: 75,
          },
        ],
      };
      jest.spyOn(assembliesFacade, 'saveSplitterConfiguration');
      initComponent();
      component.config.columns[CONTENT_DETAIL_AREA_INDEX].size = MAX_AREA_SIZE;
      component.config.columns[CONTENT_SEARCH_AREA_INDEX].size = MIN_AREA_SIZE;
      component.config.columns[CONTENT_DETAIL_AREA_INDEX].sizeBeforeCollapse = assemblyDetailSize;
      component.config.columns[CONTENT_SEARCH_AREA_INDEX].sizeBeforeCollapse = contentSearchSize;

      component.collapseArea();

      expect(assembliesFacade.saveSplitterConfiguration).toHaveBeenCalledWith(expectedSpliterConfig);
    });
  });

  describe('handleTakeOffType', () => {
    it('should automatically update takeoff type and assembly type for assembly', () => {
      initComponent();
      component.assemblyCategory = AssemblyCategory.Assembly;
      component.hasItems = true;
      component.assemblyItems = [{ calculationBase: CalculationBaseType.Count } as AssemblyItemUi];
      component.takeoffType = AssemblyType.Length;
      component.assemblyType = AssemblyType.Length;

      component.handleTakeOffType(null);

      expect(component.takeoffType).toBe(AssemblyType.Count);
      expect(component.assemblyType).toBe(AssemblyType.Count);
    });

    it('should automatically update takeoff type and assembly type for empty assembly', () => {
      initComponent();
      component.assemblyCategory = AssemblyCategory.Assembly;
      component.hasItems = false;
      component.takeoffType = AssemblyType.Length;
      component.assemblyType = AssemblyType.Length;

      component.handleTakeOffType({ assemblyType: AssemblyType.Count } as Assembly);

      expect(component.takeoffType).toBe(AssemblyType.Count);
    });

    it('should automatically update takeoff type and assembly type for designation that has not been taken off', () => {
      initComponent();
      component.assemblyCategory = AssemblyCategory.Designation;
      component.isDesignationInUse = false;
      component.hasItems = true;
      component.assemblyItems = [{ calculationBase: CalculationBaseType.Count } as AssemblyItemUi];
      component.takeoffType = AssemblyType.Length;
      component.assemblyType = AssemblyType.Length;

      component.handleTakeOffType(null);

      expect(component.takeoffType).toBe(AssemblyType.Count);
      expect(component.assemblyType).toBe(AssemblyType.Count);
    });

    it('should automatically update takeoff type and assembly type for empty designation that has not been taken off', () => {
      initComponent();
      component.assemblyCategory = AssemblyCategory.Designation;
      component.isDesignationInUse = false;
      component.hasItems = false;
      component.takeoffType = AssemblyType.Length;
      component.assemblyType = AssemblyType.Length;

      component.handleTakeOffType({ assemblyType: AssemblyType.Count } as Assembly);

      expect(component.takeoffType).toBe(AssemblyType.Count);
      expect(component.assemblyType).toBe(AssemblyType.Count);
    });

    it('should display takeoff type changes dialog for designation that has not been taken off and has items', () => {
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({
        afterClosed$: of(true),
      });

      initComponent();
      component.assemblyCategory = AssemblyCategory.Designation;
      component.isDesignationInUse = false;
      component.hasItems = true;
      component.takeoffType = AssemblyType.Length;
      component.assemblyType = AssemblyType.Length;

      component.handleTakeOffType({ assemblyType: AssemblyType.Count } as Assembly);

      expect(mepDialogService.customDialog).toHaveBeenCalled();
    });

    it('should not display takeoff type changes dialog for empty designation that has not been taken off', () => {
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({
        afterClosed$: of(true),
      });

      initComponent();
      component.assemblyCategory = AssemblyCategory.Designation;
      component.isDesignationInUse = false;
      component.hasItems = false;
      component.takeoffType = AssemblyType.Length;

      component.handleTakeOffType({ assemblyType: AssemblyType.Count } as Assembly);

      expect(mepDialogService.customDialog).not.toHaveBeenCalled();
    });

    it('should not display takeoff type changes dialog when adding an item with the same takeoff type selected by the user for designation that has not been created yet', () => {
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({
        afterClosed$: of(true),
      });

      initComponent();
      component.assemblyCategory = AssemblyCategory.Designation;
      component.isDesignationInUse = false;
      component.hasItems = true;
      component.takeoffType = AssemblyType.Count;
      component.assemblyType = AssemblyType.Count;
      component.assemblyItems = [{ calculationBase: CalculationBaseType.Count } as AssemblyItemUi];

      component.handleTakeOffType({ assemblyType: undefined } as Assembly);

      expect(mepDialogService.customDialog).not.toHaveBeenCalled();
    });

    it('should not display takeoff type changes dialog when adding an item with the same takeoff type selected by the user for designation that has not been created yet and assembly type not set on the component', () => {
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({
        afterClosed$: of(true),
      });

      initComponent();
      component.assemblyCategory = AssemblyCategory.Designation;
      component.isDesignationInUse = false;
      component.hasItems = true;
      component.takeoffType = undefined;
      component.assemblyType = undefined;
      component.assemblyItems = [{ calculationBase: CalculationBaseType.Count } as AssemblyItemUi];

      component.handleTakeOffType({ assemblyType: undefined } as Assembly);

      expect(mepDialogService.customDialog).not.toHaveBeenCalled();
    });

    it('should not automatically update takeoff type for designation that has been taken off', () => {
      initComponent();
      component.assemblyCategory = AssemblyCategory.Designation;
      component.isDesignationInUse = true;
      component.hasItems = true;
      component.takeoffType = AssemblyType.Length;

      component.handleTakeOffType(null);

      expect(component.takeoffType).toBe(AssemblyType.Length);
    });

    [
      {
        takeoffType: AssemblyType.Count,
        assemblyItems: [{ calculationBase: CalculationBaseType.Count } as AssemblyItemUi],
        takeOffTypeValidationError: null,
      },
      {
        takeoffType: AssemblyType.Count,
        assemblyItems: [
          { calculationBase: CalculationBaseType.Count } as AssemblyItemUi,
          { calculationBase: CalculationBaseType.Absolute } as AssemblyItemUi,
        ],
        takeOffTypeValidationError: null,
      },
      {
        takeoffType: AssemblyType.Count,
        assemblyItems: [
          { calculationBase: CalculationBaseType.Count } as AssemblyItemUi,
          { calculationBase: CalculationBaseType.Length } as AssemblyItemUi,
        ],
        takeOffTypeValidationError: 'takeoffTypeCountValidationMessage',
      },
      {
        takeoffType: AssemblyType.Length,
        assemblyItems: [{ calculationBase: CalculationBaseType.Length } as AssemblyItemUi],
        takeOffTypeValidationError: null,
      },
      {
        takeoffType: AssemblyType.Length,
        assemblyItems: [
          { calculationBase: CalculationBaseType.Count } as AssemblyItemUi,
          { calculationBase: CalculationBaseType.Length } as AssemblyItemUi,
        ],
        takeOffTypeValidationError: 'takeoffTypeLengthValidationMessage',
      },
      {
        takeoffType: AssemblyType.LengthAndCount,
        assemblyItems: [
          { calculationBase: CalculationBaseType.Count } as AssemblyItemUi,
          { calculationBase: CalculationBaseType.Length } as AssemblyItemUi,
        ],
        takeOffTypeValidationError: null,
      },
      {
        takeoffType: AssemblyType.LengthAndCount,
        assemblyItems: [{ calculationBase: CalculationBaseType.Length } as AssemblyItemUi],
        takeOffTypeValidationError: 'takeoffTypeCountLengthValidationMessage',
      },
      {
        takeoffType: AssemblyType.LengthAndCount,
        assemblyItems: [{ calculationBase: CalculationBaseType.Count } as AssemblyItemUi],
        takeOffTypeValidationError: 'takeoffTypeCountLengthValidationMessage',
      },
      {
        takeoffType: AssemblyType.LengthAndCount,
        assemblyItems: [],
        takeOffTypeValidationError: 'takeoffTypeCountLengthValidationMessage',
      },
      {
        takeoffType: null,
        assemblyItems: [],
        takeOffTypeValidationError: null,
      },
    ].forEach((testCase) => {
      it(`should set takeOffTypeValidationError to ${testCase.takeOffTypeValidationError} when takeoff type is ${testCase.takeoffType}`, () => {
        initComponent();
        component.assemblyCategory = AssemblyCategory.Designation;
        component.isDesignationInUse = true;
        component.hasItems = true;
        component.takeoffType = testCase.takeoffType;
        component.assemblyItems = testCase.assemblyItems;

        component.handleTakeOffType(null);

        expect(component.takeOffTypeValidationError).toBe(testCase.takeOffTypeValidationError);
      });
    });

    it('should automatically update takeoff type for empty designation that has been taken off', () => {
      initComponent();
      component.assemblyCategory = AssemblyCategory.Designation;
      component.isDesignationInUse = true;
      component.hasItems = false;
      component.takeoffType = AssemblyType.Length;

      component.handleTakeOffType({ assemblyType: AssemblyType.Count } as Assembly);

      expect(component.takeoffType).toBe(AssemblyType.Count);
    });
  });
});
