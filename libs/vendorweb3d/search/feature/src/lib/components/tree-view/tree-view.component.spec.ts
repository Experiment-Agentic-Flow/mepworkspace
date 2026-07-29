import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TreeViewComponent } from './tree-view.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { SearchService } from '../../services/search.service';
import { ActivatedRoute } from '@angular/router';
import { SearchViewModes, ToggleButton, TreeViewType } from '@hcworkspace/vendorweb3d/shared/model';
import { MOCKED_SCHEDULE, MOCKED_TREE_VIEW, MOCKED_TREE_VIEW_NODE } from '@hcworkspace/vendorweb3d/search/model';
import dxTreeView, {
  ItemClickEvent,
  ItemCollapsedEvent,
  ItemExpandedEvent,
  ItemRenderedEvent,
} from 'devextreme/ui/tree_view';
import { DxTreeViewTypes } from 'devextreme-angular/ui/tree-view';
import { Subject, of } from 'rxjs';

const INITIAL_PATH_MOCK = ['path1', 'path2', 'path3', 'path4', 'path5', 'path6'];
const PARENT_NODE_MOCK = { itemData: { schedulePath: '123', parentId: '', id: '0', text: '', hasItems: true } };
const ITEM_EVENT_COMPONENT_MOCK = {
  collapseItem: jest.fn(),
  expandItem: jest.fn(),
} as unknown as dxTreeView;
const EVENT_MOCK: Partial<ItemCollapsedEvent> = {
  component: ITEM_EVENT_COMPONENT_MOCK,
  itemElement: document.createElement('div'),
  node: {
    text: 'Path10',
    children: [
      {
        parent: {
          text: 'path1',
        },
        text: 'path11',
      },
    ],
  } as DxTreeViewTypes.Node,
};
const DxTreeViewComponentMock = {
  instance: {
    selectItem: jest.fn(),
    expandItem: jest.fn(),
  },
};

describe('TreeViewComponent', () => {
  let component: TreeViewComponent;
  let fixture: ComponentFixture<TreeViewComponent>;
  let searchFacade: Vendorweb3dSearchFacade;
  let searchService: SearchService;
  let mockActivatedRoute: Partial<ActivatedRoute>;
  let route: ActivatedRoute;
  let treeDataSubject: Subject<any[]>;

  beforeEach(async () => {
    treeDataSubject = new Subject<any[]>();

    const searchFacadeStub = {
      treeData$: treeDataSubject.asObservable(),
      toggleTreeViewBasicStructure: jest.fn(),
      selectSchedule: jest.fn(),
      selectSchedule$: of({}),
      setSearchBreadcrumbs: jest.fn(),
      resetToggleTreeView: jest.fn(),
      clearSelectedProductsWithFiles: jest.fn(),
    };

    const searchServiceStub = {
      getChildren: jest.fn().mockReturnValue([]),
      loadTreeData: jest.fn(),
      resetTreeView: of(false),
      setResetTreeView: jest.fn(),
    };

    mockActivatedRoute = {
      queryParams: of({ showCategories: true }),
    };

    await TestBed.configureTestingModule({
      declarations: [TreeViewComponent],
      providers: [
        { provide: Vendorweb3dSearchFacade, useValue: searchFacadeStub },
        { provide: SearchService, useValue: searchServiceStub },
        {
          provide: ActivatedRoute,
          useValue: mockActivatedRoute,
        },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TreeViewComponent);
    component = fixture.componentInstance;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    component.treeView = DxTreeViewComponentMock as any;

    searchFacade = TestBed.inject(Vendorweb3dSearchFacade) as jest.Mocked<Vendorweb3dSearchFacade>;
    searchService = TestBed.inject(SearchService) as jest.Mocked<SearchService>;
    route = TestBed.inject(ActivatedRoute);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('createTreeViewButtons - onInit', () => {
    it('should update buttons when isBasicTreeStructure=true', () => {
      component.isBasicTreeStructure = true;
      component.createTreeViewButtons();

      expect(component.isBasicTreeStructure).toBe(true);
      expect(component.buttons.find((b) => b.label === TreeViewType.BASIC)?.isSelected).toBe(true);
      expect(component.buttons.find((b) => b.label === TreeViewType.ADVANCED)?.isSelected).toBe(false);
      expect(component.buttons.find((b) => b.isSelected)?.label).toBe(TreeViewType.BASIC);
    });

    it('should update buttons when isBasicTreeStructure=false', () => {
      component.isBasicTreeStructure = false;
      component.createTreeViewButtons();

      expect(component.isBasicTreeStructure).toBe(false);
      expect(component.buttons.find((b) => b.label === TreeViewType.BASIC)?.isSelected).toBe(false);
      expect(component.buttons.find((b) => b.label === TreeViewType.ADVANCED)?.isSelected).toBe(true);
      expect(component.buttons.find((b) => b.isSelected)?.label).toBe(TreeViewType.ADVANCED);
    });
  });

  describe('loadTreeViewData - onInit', () => {
    it('should set isLoading true, subscribe to treeData$, update treeData and set isLoading false', () => {
      component.isLoading = false;
      const mockData = [{ id: 1 }, { id: 2 }];

      component.loadTreeViewData();

      expect(component.isLoading).toBe(true);

      treeDataSubject.next(mockData);

      expect(component.treeData).toBe(mockData);
      expect(component.isLoading).toBe(false);
    });

    it('should set isLoading false if treeData$ emits empty array', () => {
      component.isLoading = true;

      component.loadTreeViewData();

      treeDataSubject.next([]);

      expect(component.treeData).toEqual([]);
      expect(component.isLoading).toBe(false);
    });
  });

  describe('subscribeToQueryParams', () => {
    it('should call subscribeToScheduleState if showCategories is true and mode is TreeView', () => {
      const subscribeToScheduleStateSpy = jest.spyOn(component, 'subscribeToScheduleState');
      const params = { showCategories: true, mode: SearchViewModes.TreeView };
      route.queryParams = of(params);

      component.subscribeToQueryParams();
      expect(subscribeToScheduleStateSpy).toHaveBeenCalled();
    });

    it('should NOT call subscribeToScheduleState if showCategories is false', () => {
      const subscribeToScheduleStateSpy = jest.spyOn(component, 'subscribeToScheduleState');
      const params = { showCategories: false, mode: SearchViewModes.TreeView };
      route.queryParams = of(params);

      component.subscribeToQueryParams();
      expect(subscribeToScheduleStateSpy).not.toHaveBeenCalled();
    });

    it('should NOT call subscribeToScheduleState if mode is not TreeView', () => {
      const subscribeToScheduleStateSpy = jest.spyOn(component, 'subscribeToScheduleState');
      const params = { showCategories: false, mode: SearchViewModes.Filter };
      route.queryParams = of(params);

      component.subscribeToQueryParams();
      expect(subscribeToScheduleStateSpy).not.toHaveBeenCalled();
    });

    it('should NOT call subscribeToScheduleState if showCategories is missing', () => {
      const subscribeToScheduleStateSpy = jest.spyOn(component, 'subscribeToScheduleState');
      const params = { mode: SearchViewModes.TreeView };
      route.queryParams = of(params);

      component.subscribeToQueryParams();
      expect(subscribeToScheduleStateSpy).not.toHaveBeenCalled();
    });

    it('should NOT call subscribeToScheduleState if mode is missing', () => {
      const subscribeToScheduleStateSpy = jest.spyOn(component, 'subscribeToScheduleState');
      const params = { showCategories: true };
      route.queryParams = of(params);

      component.subscribeToQueryParams();
      expect(subscribeToScheduleStateSpy).not.toHaveBeenCalled();
    });
  });

  describe('subscribeToScheduleState', () => {
    afterEach(() => {
      localStorage.removeItem('isBasicTreeViewActive');
    });

    it('should call subscribeToScheduleState when subscribe on query params', () => {
      const subscribeToScheduleStateSpy = jest.spyOn(component, 'subscribeToScheduleState');
      const params = { showCategories: true, mode: SearchViewModes.TreeView };
      route.queryParams = of(params);
      component.subscribeToScheduleState();
      expect(subscribeToScheduleStateSpy).toHaveBeenCalled();
    });

    it('should set activeSchedulePath and initialPathSegments - advancedPath', () => {
      component.isBasicTreeStructure = false;

      const expectedInitialPath = MOCKED_SCHEDULE.schedulePath.replace('.\\', '').split('\\');
      const params = { showCategories: true, mode: SearchViewModes.TreeView };
      route.queryParams = of(params);
      searchFacade.selectSchedule$ = of(MOCKED_SCHEDULE);
      component.ngOnInit();
      component.subscribeToScheduleState();
      expect(component.isBasicTreeStructure).toBe(false);
      expect(component.activeSchedulePath).toBe(MOCKED_SCHEDULE.schedulePath);
      expect(component.initialPathSegments).toStrictEqual(expectedInitialPath);
    });

    it('should set activeSchedulePath and initialPathSegments - basicPath', () => {
      component.isBasicTreeStructure = true;

      const expectedInitialPath = MOCKED_SCHEDULE.schedulePath
        .replace('.\\', '')
        .split('\\')
        .filter((_, idx) => [0, 2, 3].includes(idx));
      const params = { showCategories: true, mode: SearchViewModes.TreeView };
      route.queryParams = of(params);
      searchFacade.selectSchedule$ = of(MOCKED_SCHEDULE);
      component.ngOnInit();
      component.subscribeToScheduleState();
      expect(component.isBasicTreeStructure).toBe(true);
      expect(component.activeSchedulePath).toBe(MOCKED_SCHEDULE.schedulePath);
      expect(component.initialPathSegments).toStrictEqual(expectedInitialPath);
    });
  });

  describe('loadScheduleByExistPath', () => {
    it('should call searchService.getChildren in createChildren', async () => {
      const loadScheduleByExistPathSpy = jest.spyOn(component, 'loadScheduleByExistPath');
      searchFacade.treeData$ = of(MOCKED_TREE_VIEW);
      component.itemClicked = false;
      (component as unknown as { treeView: { instance: Pick<dxTreeView, 'expandItem'> } }).treeView = {
        instance: {
          expandItem: jest.fn(),
        },
      };
      await component.createChildren(PARENT_NODE_MOCK);
      expect(searchService.getChildren).toHaveBeenCalledWith(MOCKED_TREE_VIEW, PARENT_NODE_MOCK);
      expect(loadScheduleByExistPathSpy).not.toHaveBeenCalled();
    });

    it('should call searchService.getChildren in createChildren and load loadScheduleByExistPath', async () => {
      jest.useFakeTimers();
      const loadScheduleByExistPathSpy = jest.spyOn(component, 'loadScheduleByExistPath');
      jest.spyOn(searchService, 'getChildren').mockReturnValue(MOCKED_TREE_VIEW_NODE);
      searchFacade.treeData$ = of(MOCKED_TREE_VIEW);
      component.initialPathSegments = INITIAL_PATH_MOCK;
      component.itemClicked = false;
      (component as unknown as { treeView: { instance: Pick<dxTreeView, 'expandItem'> } }).treeView = {
        instance: {
          expandItem: jest.fn(),
        },
      };
      const expectedChildNode = MOCKED_TREE_VIEW_NODE[0];
      const result = await component.createChildren(PARENT_NODE_MOCK);
      expect(searchService.getChildren).toHaveBeenCalledWith(MOCKED_TREE_VIEW, PARENT_NODE_MOCK);
      expect(loadScheduleByExistPathSpy).toHaveBeenCalledWith(result);
      jest.runAllTimers();
      expect(component.treeView.instance.expandItem).toHaveBeenCalledWith(expectedChildNode);
      jest.useRealTimers();
    });
  });

  it('should add bold class on item expanded', () => {
    const event: Partial<ItemExpandedEvent> = {
      itemElement: document.createElement('div'),
      node: {
        children: [],
      } as DxTreeViewTypes.Node,
    };
    component.onItemExpanded(event as ItemExpandedEvent);
    expect(event.itemElement.classList.contains('bold')).toBe(true);
  });

  it('should scroll to previousNodeSelected ', async () => {
    jest.useFakeTimers();
    const event: Partial<ItemExpandedEvent> = {
      itemElement: document.createElement('div'),
      node: {
        children: [{ selected: true }],
      } as DxTreeViewTypes.Node,
    };

    component.previousNodeSelected = document.createElement('div');
    component.previousNodeSelected.scrollIntoView = jest.fn();
    const scrollIntoViewSpy = jest.spyOn(component.previousNodeSelected, 'scrollIntoView');

    component.switchingBetweenTreeViews = true;

    component.onItemExpanded(event as ItemExpandedEvent);

    jest.runAllTimers();
    expect(scrollIntoViewSpy).toHaveBeenCalledWith({ block: 'center', inline: 'nearest', behavior: 'smooth' });
    expect(component.switchingBetweenTreeViews).toBe(false);
    jest.useRealTimers();
  });

  it('should not scroll to previousNodeSelected if switchingBetweenTreeViews is false', async () => {
    jest.useFakeTimers();
    const event: Partial<ItemExpandedEvent> = {
      itemElement: document.createElement('div'),
      node: {
        children: [{ selected: true }],
      } as DxTreeViewTypes.Node,
    };

    component.previousNodeSelected = document.createElement('div');
    component.previousNodeSelected.scrollIntoView = jest.fn();
    const scrollIntoViewSpy = jest.spyOn(component.previousNodeSelected, 'scrollIntoView');

    component.switchingBetweenTreeViews = false;

    component.onItemExpanded(event as ItemExpandedEvent);

    jest.runAllTimers();
    expect(scrollIntoViewSpy).not.toHaveBeenCalledWith({ block: 'center', inline: 'nearest', behavior: 'smooth' });
    expect(component.switchingBetweenTreeViews).toBe(false);
    jest.useRealTimers();
  });

  it('should not scroll to previousNodeSelected if node is not selected', async () => {
    jest.useFakeTimers();
    const event: Partial<ItemExpandedEvent> = {
      itemElement: document.createElement('div'),
      node: {
        children: [{ selected: false }],
      } as DxTreeViewTypes.Node,
    };

    component.previousNodeSelected = document.createElement('div');
    component.previousNodeSelected.scrollIntoView = jest.fn();
    const scrollIntoViewSpy = jest.spyOn(component.previousNodeSelected, 'scrollIntoView');

    component.switchingBetweenTreeViews = true;

    component.onItemExpanded(event as ItemExpandedEvent);

    jest.runAllTimers();
    expect(scrollIntoViewSpy).not.toHaveBeenCalledWith({ block: 'center', inline: 'nearest', behavior: 'smooth' });
    expect(component.switchingBetweenTreeViews).toBe(true);
    jest.useRealTimers();
  });

  it('should remove bold class on item collapsed', () => {
    const event: Partial<ItemCollapsedEvent> = {
      itemElement: document.createElement('div'),
      node: {} as DxTreeViewTypes.Node,
    };
    event.itemElement.classList.add('bold');
    component.onItemCollapsed(event as ItemCollapsedEvent);
    expect(event.itemElement.classList.contains('bold')).toBe(false);
  });

  it('should remove bold class on item collapsed and run recursiveCollapseChildren with children, include parent', () => {
    const recursiveCollapseChildrenSpy = jest.spyOn(component, 'recursiveCollapseChildren');
    const isIncludeNodeSpy = jest.spyOn(component, 'isIncludeNode');
    EVENT_MOCK.itemElement.classList.add('bold');
    component.onItemCollapsed(EVENT_MOCK as ItemCollapsedEvent);
    component.activeSchedulePath = 'path1/path2';
    expect(recursiveCollapseChildrenSpy).toHaveBeenCalled();
    expect(isIncludeNodeSpy).toHaveBeenCalled();
    expect(EVENT_MOCK.itemElement.classList.contains('bold')).toBe(false);
  });

  it('should remove bold class on item collapsed and run recursiveCollapseChildren with children, not include parent', () => {
    const recursiveCollapseChildrenSpy = jest.spyOn(component, 'recursiveCollapseChildren');
    const isIncludeNodeSpy = jest.spyOn(component, 'isIncludeNode');
    jest.spyOn(component, 'isIncludeNode').mockReturnValue(true);

    EVENT_MOCK.itemElement.classList.add('bold');
    component.onItemCollapsed(EVENT_MOCK as ItemCollapsedEvent);
    component.activeSchedulePath = 'path1/path2';
    expect(recursiveCollapseChildrenSpy).toHaveBeenCalled();
    expect(isIncludeNodeSpy).toHaveBeenCalled();
    expect(EVENT_MOCK.itemElement.classList.contains('bold')).toBe(false);
  });

  it('should call selectSchedule on item click if schedules exist', () => {
    const event: Partial<ItemClickEvent> = {
      itemData: { schedulePath: 'testSchedulePath', id: 'id', manufProductLine: 1 },
      itemElement: document.createElement('div'),
    };
    component.previousNodeSelected = null;
    component.onItemClick(event as ItemClickEvent);
    expect(searchFacade.selectSchedule).toHaveBeenCalledWith('id', 'testSchedulePath', 1);
    expect(searchFacade.clearSelectedProductsWithFiles).toHaveBeenCalled();
  });

  it('should exist node previousNodeSelected', () => {
    const event: Partial<ItemClickEvent> = {
      itemData: { schedulePath: 'testSchedulePath', id: 'id', manufProductLine: 1 },
    };
    const mockPreviousNode = document.createElement('div');
    mockPreviousNode.classList.add('active');
    component.previousNodeSelected = mockPreviousNode;
    component.onItemClick(event as ItemClickEvent);
    expect(searchFacade.selectSchedule).toHaveBeenCalledWith('id', 'testSchedulePath', 1);
    expect(mockPreviousNode.classList.contains('active')).toBe(false);
  });

  it('should select item on click', () => {
    const event: Partial<ItemClickEvent> = {
      itemData: { schedulePath: 'testSchedulePath', id: 'id' },
      itemElement: document.createElement('div'),
    };
    component.onItemClick(event as ItemClickEvent);
    expect(component.treeView.instance.selectItem).toHaveBeenCalledWith(event.itemData);
  });

  it('should add active class on item rendered if schedulePath matches activeSchedulePath', () => {
    const event: Partial<ItemRenderedEvent> = {
      itemElement: document.createElement('div'),
      itemData: { schedulePath: 'testSchedulePath' },
    };
    component.activeSchedulePath = 'testSchedulePath';
    component.onItemRendered(event as ItemRenderedEvent);
    expect(event.itemElement.classList.contains('active')).toBe(true);
  });

  it('should not add active class on item rendered if schedulePath does not match', () => {
    const event: Partial<ItemRenderedEvent> = {
      itemElement: document.createElement('div'),
      itemData: { schedulePath: 'differentSchedulePath' },
    };
    component.activeSchedulePath = 'testSchedulePath';
    component.onItemRendered(event as ItemRenderedEvent);
    expect(event.itemElement.classList.contains('active')).toBe(false);
  });

  it('should select item on rendered if schedulePath matches activeSchedulePath', () => {
    const event: Partial<ItemRenderedEvent> = {
      itemElement: document.createElement('div'),
      itemData: { schedulePath: 'testSchedulePath' },
    };
    component.activeSchedulePath = 'testSchedulePath';
    component.onItemRendered(event as ItemRenderedEvent);
    expect(component.treeView.instance.selectItem).toHaveBeenCalledWith(event.itemData);
  });

  it('should not select item on rendered if schedulePath matches activeSchedulePath', () => {
    const event: Partial<ItemRenderedEvent> = {
      itemElement: document.createElement('div'),
      itemData: { schedulePath: 'differentSchedulePath' },
    };
    component.activeSchedulePath = 'testSchedulePath';
    component.onItemRendered(event as ItemRenderedEvent);
    expect(component.treeView.instance.selectItem).not.toHaveBeenCalledWith(event.itemData);
  });

  describe('handle toggle method', () => {
    it('should set isBasicTreeStructure, isLoading, switchingBetweenTreeViews and emit event for Basic', () => {
      const emitSpy = jest.spyOn(component.treeViewChanged, 'emit');
      const event: ToggleButton = { label: 'Basic', isSelected: true };

      component.toggle(event);

      expect(component.isBasicTreeStructure).toBe(true);
      expect(component.isLoading).toBe(true);
      expect(component.switchingBetweenTreeViews).toBe(true);
      expect(searchFacade.toggleTreeViewBasicStructure).toHaveBeenCalledWith(true);
      expect(emitSpy).toHaveBeenCalled();
    });

    it('should set isBasicTreeStructure, isLoading, switchingBetweenTreeViews and emit event for Advanced', () => {
      const emitSpy = jest.spyOn(component.treeViewChanged, 'emit');
      const event: ToggleButton = { label: 'Advanced', isSelected: true };

      component.toggle(event);

      expect(component.isBasicTreeStructure).toBe(false);
      expect(component.isLoading).toBe(true);
      expect(component.switchingBetweenTreeViews).toBe(true);
      expect(searchFacade.toggleTreeViewBasicStructure).toHaveBeenCalledWith(false);
      expect(emitSpy).toHaveBeenCalled();
    });
  });
});
