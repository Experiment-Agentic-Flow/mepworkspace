import { CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AiDesignationsFacade, AssembliesFacade } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import {
  Assembly,
  ReplaceAssemblyRequest,
  SplitterConfig,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { AssembliesComponent } from './assemblies.component';
import { ContentListManagementApiService } from '@hcworkspace/shared/content/list-management/data-access';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { ContentListManagementApi } from '@hcworkspace/shared/content/list-management/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { featureScopeName } from '../../transloco.scope';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { DesignationsAutoCreateComponent } from '../designations-auto-create/designations-auto-create.component';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { AssembliesListDeletionHandler } from '../../services/assemblies-list-deletion-handler';

describe('AssembliesComponent', () => {
  let component: AssembliesComponent;
  let fixture: ComponentFixture<AssembliesComponent>;
  let contentListManagementApiMock: ContentListManagementApi;
  let assembliesFacade: AssembliesFacade;
  let estimatesApi: EstimatesApi;
  let featureFlagsApi: FeatureFlagsApi;
  let aiDesignationsFacade: AiDesignationsFacade;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let assembliesListDeletionHandler: AssembliesListDeletionHandler;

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
    sharedGraphicalTakeoffApi.cancelSelectionRectangle = jest.fn();

    aiDesignationsFacade = MockService(AiDesignationsFacade, {
      createAiDesignationsSuccess$: EMPTY,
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

    assembliesListDeletionHandler = MockService(AssembliesListDeletionHandler, {
      deletionRejected: signal(false),
    });

    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [AssembliesComponent, MockComponent(DesignationsAutoCreateComponent)],
      providers: [
        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
        { provide: ContentListManagementApiService, useValue: contentListManagementApiMock },
        { provide: AssembliesFacade, useValue: assembliesFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: AiDesignationsFacade, useValue: aiDesignationsFacade },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: AssembliesListDeletionHandler, useValue: assembliesListDeletionHandler },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
      ],
    }).compileComponents();

    TestBed.overrideComponent(AssembliesComponent, {
      set: {
        imports: [TranslocoTestingModule, MockComponent(DesignationsAutoCreateComponent)],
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

  describe('createAiDesignationsSuccess$', () => {
    it('should call closePopUp when createAiDesignationsSuccess$ emits', () => {
      const aiDesignationsFacade: AiDesignationsFacade = TestBed.inject(AiDesignationsFacade);
      const createAiDesignationsSubject = new Subject<any>();
      aiDesignationsFacade.createAiDesignationsSuccess$ = createAiDesignationsSubject.asObservable();
      initComponent();
      jest.spyOn(component, 'closePopUp');
      component.showDesignationsAutoCreate = true;

      expect(component.closePopUp).not.toHaveBeenCalled();
      createAiDesignationsSubject.next({ drawingId: '123456' });

      expect(component.closePopUp).toHaveBeenCalled();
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

      expect(assembliesFacade.moveAssembly).toBeCalledTimes(0);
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
    it('should set showDesignationsAutoCreate to false, the selected AI drawing to null and cancel the selection rectangle', () => {
      jest.spyOn(aiDesignationsFacade, 'aiDrawingSelected');
      initComponent();
      component.showDesignationsAutoCreate = true;

      // Replace with a test double
      component['sharedGraphicalTakeoffApi'].cancelSelectionRectangle = jest.fn();

      component.closePopUp();

      expect(component.showDesignationsAutoCreate).toEqual(false);
      expect(aiDesignationsFacade.aiDrawingSelected).toHaveBeenCalledWith(null);
      expect(component['sharedGraphicalTakeoffApi'].cancelSelectionRectangle).toHaveBeenCalled();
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
});
