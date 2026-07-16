import { CUSTOM_ELEMENTS_SCHEMA, signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssembliesFacade, AssembliesService } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import {
  Assembly,
  ReplaceAssemblyRequest,
  SplitterConfig,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { AssembliesComponent } from './assemblies.component';
import {
  ContentListManagementApiService,
  ContentListManagementService,
} from '@hcworkspace/shared/content/list-management/data-access';
import { ContentListFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { ContentListManagementApi } from '@hcworkspace/shared/content/list-management/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { featureScopeName } from '../../transloco.scope';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';
import { AiScheduleReaderComponent } from '@hcworkspace/shared/estimating/schedules/feature';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { AIScheduleStatus, ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';

describe('AssembliesComponent', () => {
  let component: AssembliesComponent;
  let fixture: ComponentFixture<AssembliesComponent>;
  let contentListManagementApiMock: ContentListManagementApi;
  let assembliesFacade: AssembliesFacade;
  let estimatesApi: EstimatesApi;
  let featureFlagsApi: FeatureFlagsApi;
  let schedulesApi: SchedulesApi;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let contentListManagementServiceMock: ContentListManagementService;
  let assembliesServiceMock: AssembliesService;
  let contentListFacadeMock: ContentListFacade;

  beforeEach(() => {
    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    contentListManagementApiMock = MockService(ContentListManagementApiService, {
      selectedList$: of({
        id: '1',
        parentId: '2',
        description: 'description',
        hasChildren: false,
        isSeeded: true,
      } as ContentList),
      showOrderedContent: jest.fn(),
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate$: EMPTY,
      selectedEstimateId: signal<string>('123456'),
    });

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi);
    sharedGraphicalTakeoffApi.cancelAllSelectionRectangles = jest.fn();

    contentListManagementServiceMock = MockService(ContentListManagementService, {
      getDescendantsListIds: () => of([]),
    });

    assembliesServiceMock = MockService(AssembliesService, {
      isDesignationInUse: () => of(false),
    });

    contentListFacadeMock = MockService(ContentListFacade, {
      selectedList: signal(null),
    });

    schedulesApi = MockService(SchedulesApi, {
      createAiDesignationsSuccess$: EMPTY,
      createAiDesignationsFailed$: EMPTY,
      scheduleDrawingSelected: jest.fn(),
      deleteAllSchedules: jest.fn(),
      createAiDesignationsAndContentList: jest.fn(),
      aiSchedulesPending: signal([]),
      aiSchedulesCreated: signal([]),
      createSchedulesComplete: jest.fn(),
    });

    const defaultAssembliesConfig: SplitterConfig = {
      name: 'Assemblies',
      columns: [
        {
          size: 25,
          minSize: 25,
          rows: [],
        },
        {
          size: 75,
          minSize: 25,
          rows: [],
        },
      ],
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

    assembliesFacade = MockService(AssembliesFacade);
    assembliesFacade.splitterConfigurationForAssemblies$ = of(defaultAssembliesConfig);
    assembliesFacade.setSelectedCategories = jest.fn();
    assembliesFacade.selectedAssembly$ = of({ id: '1' } as Assembly);

    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [
        AssembliesComponent,
        MockComponent(AiScheduleReaderComponent)
      ],
      imports: [ ],
      providers: [
        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
        { provide: ContentListManagementApiService, useValue: contentListManagementApiMock },
        { provide: AssembliesFacade, useValue: assembliesFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: SchedulesApi, useValue: schedulesApi },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: MepToastService, useValue: MockService(MepToastService) },
        { provide: ContentListManagementService, useValue: contentListManagementServiceMock },
        { provide: AssembliesService, useValue: assembliesServiceMock },
        { provide: ContentListFacade, useValue: contentListFacadeMock },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    TestBed.overrideComponent(AssembliesComponent, {
      set: {
        imports: [TranslocoTestingModule],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
  });

  function initComponent() {
    fixture = TestBed.createComponent(AssembliesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  describe('isDeleteDisabled', () => {
    it('should be true when the selected list or its descendants contain designations in use', () => {
      contentListManagementApiMock.selectedList$ = of({ id: '1' } as ContentList);
      contentListManagementServiceMock.getDescendantsListIds = jest.fn().mockReturnValue(of(['2', '3']));
      assembliesServiceMock.isDesignationInUse = jest.fn().mockReturnValue(of(true));

      initComponent();

      expect(contentListManagementServiceMock.getDescendantsListIds).toHaveBeenCalledWith('1');
      expect(assembliesServiceMock.isDesignationInUse).toHaveBeenCalledWith(null, ['1', '2', '3']);
      expect(component.isDeleteDisabled()).toBe(true);
    });

    it('should be false when no designations are in use', () => {
      contentListManagementApiMock.selectedList$ = of({ id: '1' } as ContentList);
      contentListManagementServiceMock.getDescendantsListIds = jest.fn().mockReturnValue(of([]));
      assembliesServiceMock.isDesignationInUse = jest.fn().mockReturnValue(of(false));

      initComponent();

      expect(component.isDeleteDisabled()).toBe(false);
    });

    it('should be false when no list is selected', () => {
      contentListManagementApiMock.selectedList$ = of(null);

      initComponent();

      expect(component.isDeleteDisabled()).toBe(false);
    });
  });

  describe('createAiDesignationsSuccess$', () => {
    it('should call scheduleProcessing when createAiDesignationsSuccess$ emits', () => {
      const schedulesApi: SchedulesApi = TestBed.inject(SchedulesApi);
      const createAiDesignationsSubject = new Subject<any>();
      schedulesApi.createAiDesignationsSuccess$ = createAiDesignationsSubject.asObservable();
      initComponent();
      jest.spyOn(component, 'closePopUp');
      jest.spyOn(component, 'scheduleProcessing');
      component.showDesignationsAutoCreate = true;

      expect(component.closePopUp).not.toHaveBeenCalled();
      createAiDesignationsSubject.next({ drawingId: '123456' });

      expect(component.scheduleProcessing).toHaveBeenCalled();
    });
  });

  describe('createAiDesignationsFailed$', () => {
    it('should call scheduleProcessing when createAiDesignationsFailed$ emits', () => {
      const schedulesApi: SchedulesApi = TestBed.inject(SchedulesApi);
      const createAiDesignationsSubject = new Subject<any>();
      schedulesApi.createAiDesignationsFailed$ = createAiDesignationsSubject.asObservable();
      initComponent();
      jest.spyOn(component, 'closePopUp');
      jest.spyOn(component, 'scheduleProcessing');
      component.showDesignationsAutoCreate = true;

      expect(component.closePopUp).not.toHaveBeenCalled();
      createAiDesignationsSubject.next({ drawingId: '123456' });

      expect(component.scheduleProcessing).toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('should pass customAddActions to the content tree list if designations Auto Create is Enabled and is a designation', () => {
      featureFlagsApi.getFlagStatus = (flag) => {
        return signal(flag === 'TruEst_Designations_AutoCreate');
      };
      initComponent();
      component.assemblyCategory = AssemblyCategory.Designation;

      component.ngOnInit();

      expect(component.customAddActions).toEqual([
        {
          id: 'addListFromSchedules',
          text: 'designationsAutoCreate.createDesignationsFromSchedules',
          imageSrc: 'assets/shared/images/ai-outline.svg',
        },
      ]);
    });

    it('should not pass customAddActions to the content tree list if designations Auto Create is Enabled but not a designation', () => {
      featureFlagsApi.getFlagStatus = (flag) => {
        return signal(flag === 'TruEst_Designations_AutoCreate');
      };
      initComponent();
      component.assemblyCategory = AssemblyCategory.Assembly;

      component.ngOnInit();

      expect(component.customAddActions).toEqual([]);
    });

    it('should not pass customAddActions to the content tree list if designations Auto Create is not Enabled ', () => {
      featureFlagsApi.getFlagStatus = (flag) => {
        return signal(flag !== 'TruEst_Designations_AutoCreate');
      };
      initComponent();

      expect(component.customAddActions).toEqual([]);
    });

    it('should set scheduleReaderTile, scheduleReaderDescription, and processButtonText when designations Auto Create is Enabled and is a designation', () => {
      featureFlagsApi.getFlagStatus = (flag) => {
        return signal(flag === 'TruEst_Designations_AutoCreate');
      };
      initComponent();
      component.assemblyCategory = AssemblyCategory.Designation;

      component.ngOnInit();

      expect(component.scheduleReaderTile).toEqual('designationsAutoCreate.createDesignationsFromListTitle');
      expect(component.scheduleReaderDescription).toEqual('designationsAutoCreate.createDesignationsFromListDescription');
      expect(component.processButtonText).toEqual('designationsAutoCreate.processSchedulesButton');
    });

    it('should not set scheduleReaderTile when assembly category is not Designation', () => {
      featureFlagsApi.getFlagStatus = (flag) => {
        return signal(flag === 'TruEst_Designations_AutoCreate');
      };
      initComponent();
      component.assemblyCategory = AssemblyCategory.Assembly;

      component.ngOnInit();

      expect(component.scheduleReaderTile).toEqual('');
      expect(component.scheduleReaderDescription).toEqual('');
      expect(component.processButtonText).toEqual('');
    });
  });

  it('should have assembliesDragAndDropGroup set', () => {
    initComponent();

    expect(component.assembliesDragAndDropGroup).toEqual('AssembliesDragAndDropGroup');
  });

  it('should set selectedAssemblyId when selectedAssembly$ emits a value', () => {
    assembliesFacade.selectedAssembly$ = of({ id: '1' } as Assembly);

    initComponent();

    expect(component.selectedAssemblyId).toEqual('1');
  });

  it('should call selectedListChanged when selectedList$ emits a value', () => {
    const selectedList = { id: '1', parentId: '2', description: 'description', hasChildren: false, isSeeded: true };
    contentListManagementApiMock.selectedList$ = of(selectedList);

    jest.spyOn(assembliesFacade, 'selectedListChanged');
    initComponent();

    expect(assembliesFacade.selectedListChanged).toHaveBeenCalledWith(selectedList);
    expect(component.selectedList).toBe(selectedList);
  });

  it('should call showOrderedContent', () => {
    initComponent();

    expect(contentListManagementApiMock.showOrderedContent).toHaveBeenCalled();
  });

  describe('onDragEnd', () => {
    it('should call save splitter configuration from assemblies facade', () => {
      const e = {
        gutterNum: 1,
        sizes: [66, 33],
      };
      const expected: SplitterConfig = {
        name: 'Assemblies',
        columns: [
          {
            size: 66,
            minSize: 25,
            rows: [],
          },
          {
            size: 33,
            minSize: 25,
            rows: [],
          },
        ],
      };
      jest.spyOn(assembliesFacade, 'saveSplitterConfiguration');

      initComponent();
      component.onDragEnd(e);

      expect(assembliesFacade.saveSplitterConfiguration).toHaveBeenCalledWith(expected);
    });
  });

  describe('onDropElementToList', () => {
    it('should call moveAssembly from assemblies facade with correct move details', () => {
      const e = {
        event: {
          itemData: {
            id: '1',
            description: 'test',
          },
        },
        destinationList: {
          id: '10',
        },
      };

      const moveRequest: ReplaceAssemblyRequest = {
        description: e.event.itemData.description,
        listId: e.destinationList.id,
      };

      jest.spyOn(assembliesFacade, 'moveAssembly');

      initComponent();
      component.onDropElementToList(e);

      expect(assembliesFacade.moveAssembly).toHaveBeenCalledWith(
        e.event.itemData.id,
        undefined,
        undefined,
        e.destinationList.id
      );
    });

    it('should not call moveAssembly from assemblies facade', () => {
      const e = {
        event: {
          itemData: {
            id: '1',
            description: 'test',
          },
        },
        destinationList: {
          id: '10',
        },
      };

      const selectedList = { id: '10' } as ContentList;
      contentListManagementApiMock.selectedList$ = of(selectedList);

      jest.spyOn(assembliesFacade, 'moveAssembly');

      initComponent();
      component.onDropElementToList(e);

      expect(assembliesFacade.moveAssembly).toHaveBeenCalledTimes(0);
    });

    it('should cancel and not call moveAssembly when destinationList is falsy', () => {
      const e: any = {
        event: { itemData: { id: '1' } },
        destinationList: null,
        cancel: false,
      };

      jest.spyOn(assembliesFacade, 'moveAssembly');
      initComponent();

      component.onDropElementToList(e);

      expect(e.cancel).toBe(true);
      expect(assembliesFacade.moveAssembly).not.toHaveBeenCalled();
    });
  });

  describe('onCustomAddActionClicked', () => {
    it('should set showDesignationsAutoCreate to true when addListFromSchedules is clicked', () => {
      initComponent();

      component.onCustomAddActionClicked({ id: 'addListFromSchedules' });

      expect(component.showDesignationsAutoCreate).toEqual(true);
    });

    it('should not change showDesignationsAutoCreate when other action is clicked', () => {
      initComponent();

      component.onCustomAddActionClicked({ id: 'otherAction' });

      expect(component.showDesignationsAutoCreate).toEqual(false);
    });
  });

  describe('closePopUp', () => {
    it('should set showDesignationsAutoCreate to false', () => {
     
      initComponent();
      component.showDesignationsAutoCreate = true;


      component.closePopUp();

      expect(component.showDesignationsAutoCreate).toEqual(false);
    });
  });

   describe('onCancelButtonClicked', () => {
    it('should set showDesignationsAutoCreate to false', () => {
     
      initComponent();
      component.showDesignationsAutoCreate = true;


      component.onCancelButtonClicked();

      expect(component.showDesignationsAutoCreate).toEqual(false);
    });
  });

  describe('Assembly List Loading', () => {
    it('should load designation lists that are scoped to the estimate when the assembly category is designations', () => {
      fixture = TestBed.createComponent(AssembliesComponent);
      component = fixture.componentInstance;
      component.assemblyCategory = AssemblyCategory.Designation;
      fixture.detectChanges();

      expect(component.estimateId).toEqual('123456');
      expect(component.categories).toEqual(['Estimating:Designations']);
    });

    it('should load assembly lists which are NOT scoped to the estimate when the assembly category is assemblies', () => {
      fixture = TestBed.createComponent(AssembliesComponent);
      component = fixture.componentInstance;
      component.assemblyCategory = AssemblyCategory.Assembly;
      fixture.detectChanges();

      expect(component.estimateId).toBeNull();
      expect(component.categories).toEqual(['Estimating:Assemblies']);
    });
  });

  describe('showScheduleCategories', () => {
    it('should return true when assemblyCategory is Designation and designationLinkAutocount is enabled', () => {
      featureFlagsApi.getFlagStatus = (flag) => {
        return signal(flag === 'TruEst_DesignationLinkAutocount');
      };
      initComponent();
      component.assemblyCategory = AssemblyCategory.Designation;

      expect(component.showScheduleCategories()).toBe(true);
    });

    it('should return false when assemblyCategory is not Designation', () => {
      featureFlagsApi.getFlagStatus = (flag) => {
        return signal(flag === 'TruEst_DesignationLinkAutocount');
      };
      initComponent();
      component.assemblyCategory = AssemblyCategory.Assembly;

      expect(component.showScheduleCategories()).toBe(false);
    });

    it('should return false when designationLinkAutocount is disabled', () => {
      featureFlagsApi.getFlagStatus = () => signal(false);
      initComponent();
      component.assemblyCategory = AssemblyCategory.Designation;

      expect(component.showScheduleCategories()).toBe(false);
    });
  });

  describe('onProcessDesignations', () => {
    it('should call createAiDesignationsAndContentList from schedulesApi with correct parameters', () => {
      const schedulesApi: SchedulesApi = TestBed.inject(SchedulesApi);

      const aiSchedules = [
        { id: '1',
          drawingId: 'drawing1',
          designations: [{id: 'id1'}],
          name: 'Schedule 1',
        },
        { id: '2',
          drawingId: 'drawing1',
          designations: [{id: 'id2'}],
          name: 'Schedule 2',
        },
      ];

      jest.spyOn(schedulesApi, 'createAiDesignationsAndContentList');
      initComponent();

      component.onProcessDesignations(aiSchedules as any);  
      expect(schedulesApi.createAiDesignationsAndContentList).toHaveBeenCalledWith(
        '123456',
        'Estimating:Designations',
        [
          {
            designations: [{id: 'id1', scheduleCategory: undefined, assemblyCategory: AssemblyCategory.Designation}],
            contentList: {
              description: 'Schedule 1',
              parentId: null,
              entityId: '123456',
            } as ContentList,
            drawingId: 'drawing1',
          },
          {
            designations: [{id: 'id2', scheduleCategory: undefined, assemblyCategory: AssemblyCategory.Designation}],
            contentList: {
              description: 'Schedule 2',
              parentId: null,
              entityId: '123456',
            } as ContentList,
            drawingId: 'drawing1',
          }
        ]
      );
    });

    it('should map schedule.category onto each designation as scheduleCategory', () => {
      const schedulesApi: SchedulesApi = TestBed.inject(SchedulesApi);
      const aiSchedules = [
        {
          id: '1',
          drawingId: 'drawing1',
          designations: [{ id: 'id1' }, { id: 'id2' }],
          name: 'Schedule 1',
          category: ScheduleCategory.Pipes,
        },
        {
          id: '2',
          drawingId: 'drawing2',
          designations: [{ id: 'id3' }],
          name: 'Schedule 2',
          category: ScheduleCategory.Ducts,
        },
      ];

      jest.spyOn(schedulesApi, 'createAiDesignationsAndContentList');
      initComponent();

      component.onProcessDesignations(aiSchedules as any);

      expect(schedulesApi.createAiDesignationsAndContentList).toHaveBeenCalledWith(
        '123456',
        'Estimating:Designations',
        [
          {
            designations: [
              { id: 'id1', scheduleCategory: ScheduleCategory.Pipes, assemblyCategory: AssemblyCategory.Designation },
              { id: 'id2', scheduleCategory: ScheduleCategory.Pipes, assemblyCategory: AssemblyCategory.Designation },
            ],
            contentList: {
              description: 'Schedule 1',
              parentId: null,
              entityId: '123456',
            } as ContentList,
            drawingId: 'drawing1',
          },
          {
            designations: [{ id: 'id3', scheduleCategory: ScheduleCategory.Ducts, assemblyCategory: AssemblyCategory.Designation }],
            contentList: {
              description: 'Schedule 2',
              parentId: null,
              entityId: '123456',
            } as ContentList,
            drawingId: 'drawing2',
          },
        ]
      );
    });

    it('should set showInProgressSpinner to true when called', () => {
      initComponent();
      expect(component.showInProgressSpinner).toBe(false);

      component.onProcessDesignations([]);

      expect(component.showInProgressSpinner).toBe(true);
    });
  });

  describe('scheduleProcessing', () => {
    it('should close the pop up and show failure toast when all schedules are processed and some have failed', () => {
      const toastService = TestBed.inject(MepToastService);
      const schedulesApi: SchedulesApi = TestBed.inject(SchedulesApi);
      jest.spyOn(toastService, 'error');
      jest.spyOn(schedulesApi, 'deleteAllSchedules');
      
      schedulesApi.aiSchedulesPending = signal([
        { id: '1',
          drawingId: 'drawing1',
          designations: [],
          name: 'Schedule 1',
        },
        { id: '2',
          drawingId: 'drawing1',
          designations: [],
          name: 'Schedule 2',
        },
      ]);

      schedulesApi.aiSchedulesCreated = signal([
        { id: '1',
          drawingId: 'drawing1',
          designations: [],
          name: 'Schedule 1',
          status: AIScheduleStatus.failure
        },
        { id: '2',
          drawingId: 'drawing1',
          designations: [],
          name: 'Schedule 2',
          status: AIScheduleStatus.success
        },
      ]);

      initComponent();
      jest.spyOn(component, 'closePopUp');
      component.showInProgressSpinner = true;

      component.scheduleProcessing();

      expect(component.showInProgressSpinner).toBe(false);
      expect(component.closePopUp).toHaveBeenCalled();
      expect(schedulesApi.deleteAllSchedules).toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledWith('assemblies.designationsAutoCreate.createDesignationsFailed');
    });

    it('should close the pop up and clear pending schedules but not show failure toast when all schedules are processed successfully', () => {
      const toastService = TestBed.inject(MepToastService);
      const schedulesApi: SchedulesApi = TestBed.inject(SchedulesApi);
      jest.spyOn(toastService, 'error');
      jest.spyOn(schedulesApi, 'deleteAllSchedules');
      jest.spyOn(schedulesApi, 'createSchedulesComplete');
      schedulesApi.aiSchedulesPending  = signal([
        { id: '1',
          drawingId: 'drawing1',
          designations: [],
          name: 'Schedule 1',
        },
        { id: '2',
          drawingId: 'drawing1',
          designations: [],
          name: 'Schedule 2',
        },
      ]);
      
      schedulesApi.aiSchedulesCreated = signal([
        { id: '1',
          drawingId: 'drawing1',
          designations: [],
          name: 'Schedule 1',
          status: AIScheduleStatus.success
        },
        { id: '2',
          drawingId: 'drawing1',
          designations: [],
          name: 'Schedule 2',
          status: AIScheduleStatus.success
        },
      ]);

      initComponent();
      jest.spyOn(component, 'closePopUp');
      component.showInProgressSpinner = true;

      component.scheduleProcessing();

      expect(component.showInProgressSpinner).toBe(false);
      expect(component.closePopUp).toHaveBeenCalled();
      expect(schedulesApi.deleteAllSchedules).toHaveBeenCalled();
      expect(toastService.error).not.toHaveBeenCalled();
      expect(schedulesApi.createSchedulesComplete).toHaveBeenCalled();
    });

    it('should not close the pop up or change spinner state when schedules are not done processing', () => {
      const toastService = TestBed.inject(MepToastService);
      const schedulesApi: SchedulesApi = TestBed.inject(SchedulesApi);
      jest.spyOn(toastService, 'error');
      jest.spyOn(schedulesApi, 'deleteAllSchedules');
      jest.spyOn(schedulesApi, 'createSchedulesComplete');
      
      schedulesApi.aiSchedulesPending  = signal([
        { id: '1',
          drawingId: 'drawing1',
          designations: [],
          name: 'Schedule 1',
        },
        { id: '2',
          drawingId: 'drawing1',
          designations: [],
          name: 'Schedule 2',
        },
      ]);
      
      schedulesApi.aiSchedulesCreated = signal([
        { id: '1',
          drawingId: 'drawing1',
          designations: [],
          name: 'Schedule 1',
          status: AIScheduleStatus.success
        }
      ]);

      initComponent();
      jest.spyOn(component, 'closePopUp');
      component.showInProgressSpinner = true;

      component.scheduleProcessing();

      expect(component.showInProgressSpinner).toBe(true);
      expect(component.closePopUp).not.toHaveBeenCalled();
      expect(schedulesApi.deleteAllSchedules).not.toHaveBeenCalled();
      expect(toastService.error).not.toHaveBeenCalled();
      expect(schedulesApi.createSchedulesComplete).not.toHaveBeenCalled();
    });
  });
});
