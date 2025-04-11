import { CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import {
  Assembly,
  ReplaceAssemblyRequest,
  SplitterConfig,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AssembliesComponent } from './assemblies.component';
import { ContentListManagementApiService } from '@hcworkspace/shared/content/list-management/data-access';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { ContentListManagementApi } from '@hcworkspace/shared/content/list-management/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('AssembliesComponent', () => {
  let component: AssembliesComponent;
  let fixture: ComponentFixture<AssembliesComponent>;
  let contentListManagementApiMock: ContentListManagementApi;
  let assembliesFacade: AssembliesFacade;
  let estimatesApi: EstimatesApi;
  let featureFlagsApi: FeatureFlagsApi;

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

    assembliesFacade = MockService(AssembliesFacade);
    assembliesFacade.splitterConfigurationForAssemblies$ = of(defaultAssembliesConfig);
    assembliesFacade.setSelectedCategories = jest.fn();
    assembliesFacade.selectedAssembly$ = of({ id: '1' } as Assembly);

    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [AssembliesComponent],
      providers: [
        { provide: ContentListManagementApiService, useValue: contentListManagementApiMock },
        { provide: AssembliesFacade, useValue: assembliesFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
      ],
    }).compileComponents();

    TestBed.overrideComponent(AssembliesComponent, {
      set: {
        imports: [],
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

  describe('ngOnInit', () => {
    it('should set the categories tag to Estimating:Designations_the estimate id if the assembly category is designation', () => {
      initComponent();

      component.categories = [];
      component.assemblyCategory = 'designation';

      fixture.detectChanges();

      component.ngOnInit();

      expect(component.categories).toEqual(['Estimating:Designations_123456']);
    });

    it('should set the categories tag to Estimating:Assemblies if the assembly category is not designation', () => {
      initComponent();

      component.categories = [];
      component.assemblyCategory = 'test';

      fixture.detectChanges();

      component.ngOnInit();

      expect(component.categories).toEqual(['Estimating:Assemblies']);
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

  it('should call showOrderedContent when TruEst_DEV_UserDefinedOrder is set on true', () => {
    featureFlagsApi.getFlagStatus = (flag) => {
      return signal(flag === 'TruEst_DEV_UserDefinedOrder' ? true : false);
    };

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

      expect(assembliesFacade.moveAssembly).toHaveBeenCalledWith(e.event.itemData.id, undefined, undefined, e.destinationList.id);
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
});
