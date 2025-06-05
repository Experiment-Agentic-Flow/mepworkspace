import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TreeViewComponent } from './tree-view.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { SearchService } from '../../services/search.service';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { SearchViewModes, ToggleButton } from '@hcworkspace/vendorweb3d/shared/model';
import { MOCKED_SCHEDULE, MOCKED_TREE_VIEW, MOCKED_TREE_VIEW_NODE } from '@hcworkspace/vendorweb3d/search/model';
import dxTreeView, {
  ItemClickEvent,
  ItemCollapsedEvent,
  ItemExpandedEvent,
  ItemRenderedEvent,
} from 'devextreme/ui/tree_view';
import { DxTreeViewTypes } from 'devextreme-angular/ui/tree-view';

const INITIAL_PATH_MOCK = ['0'];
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

describe('TreeViewComponent', () => {
  let component: TreeViewComponent;
  let fixture: ComponentFixture<TreeViewComponent>;
  let searchFacade: Vendorweb3dSearchFacade;
  let searchService: SearchService;
  let mockActivatedRoute: Partial<ActivatedRoute>;
  let route: ActivatedRoute;
  let isBasicActive$: BehaviorSubject<boolean>;
  let treeDataSubject: Subject<any[]>;

  beforeEach(async () => {
    isBasicActive$ = new BehaviorSubject<boolean>(false);
    treeDataSubject = new Subject<any[]>();

    const searchFacadeStub = {
      treeData$: treeDataSubject.asObservable(),
      toggleTreeViewStuctureButton: jest.fn(),
      getIsBasicTreeViewStucture$: isBasicActive$.asObservable(),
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
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TreeViewComponent);
    component = fixture.componentInstance;

    searchFacade = TestBed.inject(Vendorweb3dSearchFacade) as jest.Mocked<Vendorweb3dSearchFacade>;
    searchService = TestBed.inject(SearchService) as jest.Mocked<SearchService>;
    route = TestBed.inject(ActivatedRoute);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getIsBasicTreeViewStucture$ subscription - onInit', () => {
    it('should set isBasicActive, update buttons and selectedButton when observable emits true', () => {
      isBasicActive$.next(true);
      fixture.detectChanges();

      expect(component.isBasicActive).toBe(true);
      expect(component.buttons.find(b => b.label === 'Basic')?.isSelected).toBe(true);
      expect(component.buttons.find(b => b.label === 'Advanced')?.isSelected).toBe(false);
      expect(component.selectedButton.label).toBe('Basic');
    });

    it('should set isBasicActive, update buttons and selectedButton when observable emits false', () => {
      isBasicActive$.next(false);
      fixture.detectChanges();

      expect(component.isBasicActive).toBe(false);
      expect(component.buttons.find(b => b.label === 'Basic')?.isSelected).toBe(false);
      expect(component.buttons.find(b => b.label === 'Advanced')?.isSelected).toBe(true);
      expect(component.selectedButton.label).toBe('Advanced');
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

  it('should call unselectAll and subscribeToQueryParamsSpy on ngOnInit', () => {
    const subscribeToQueryParamsSpy = jest.spyOn(component, 'subscribeToQueryParams');
    const unselectAllSpy = jest.spyOn(component, 'unselectAll');
    component.ngOnInit();
    expect(subscribeToQueryParamsSpy).toHaveBeenCalled();
    expect(unselectAllSpy).toHaveBeenCalled();
  });

  it('should call unselectAll on ngOnInit when searchService emit value', () => {
    const unselectAllSpy = jest.spyOn(component, 'unselectAll');
    searchService.resetTreeView = new BehaviorSubject(true);
    component.ngOnInit();
    expect(unselectAllSpy).toHaveBeenCalled();
  });

  it('should call subscribeToScheduleState when subscribe on query params', () => {
    const subscribeToScheduleStateSpy = jest.spyOn(component, 'subscribeToScheduleState');
    const params = { showCategories: true, mode: SearchViewModes.TreeView };
    route.queryParams = of(params);
    component.ngOnInit();
    expect(subscribeToScheduleStateSpy).toHaveBeenCalled();
  });

  it('should set activeSchedulePath and initialPath', () => {
    const expectedInitialPath = MOCKED_SCHEDULE.path.split('/');
    const params = { showCategories: true, mode: SearchViewModes.TreeView };
    route.queryParams = of(params);
    searchFacade.selectSchedule$ = of(MOCKED_SCHEDULE);
    component.ngOnInit();
    expect(component.activeSchedulePath).toBe(MOCKED_SCHEDULE.schedulePath);
    expect(component.initialPath).toStrictEqual(expectedInitialPath);
  });

  it('should call treeView unselectAll and collapseAll', () => {
    (
      component as unknown as { treeView: { instance: Partial<Pick<dxTreeView, 'unselectAll' | 'collapseAll'>> } }
    ).treeView = {
      instance: {
        unselectAll: jest.fn(),
        collapseAll: jest.fn(),
      },
    };
    component.unselectAll();
    expect(component.treeView.instance.unselectAll).toHaveBeenCalled();
    expect(component.treeView.instance.collapseAll).toHaveBeenCalled();
  });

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
    component.initialPath = INITIAL_PATH_MOCK;
    component.itemClicked = false;
    (component as unknown as { treeView: { instance: Pick<dxTreeView, 'expandItem'> } }).treeView = {
      instance: {
        expandItem: jest.fn(),
      },
    };
    const expectedChildNode = MOCKED_TREE_VIEW_NODE[INITIAL_PATH_MOCK[0]];
    const result = await component.createChildren(PARENT_NODE_MOCK);
    expect(searchService.getChildren).toHaveBeenCalledWith(MOCKED_TREE_VIEW, PARENT_NODE_MOCK);
    expect(loadScheduleByExistPathSpy).toHaveBeenCalledWith(result);
    jest.runAllTimers();
    expect(component.treeView.instance.expandItem).toHaveBeenCalledWith(expectedChildNode);
    jest.useRealTimers();
  });

  it('should add bold class on item expanded', () => {
    const event: Partial<ItemExpandedEvent> = {
      itemElement: document.createElement('div'),
    };
    component.onItemExpanded(event as ItemExpandedEvent);
    expect(event.itemElement.classList.contains('bold')).toBe(true);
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
      itemData: { schedulePath: 'testSchedulePath', parentId: 'parent1' },
      itemElement: document.createElement('div'),
    };
    component.previousNodeSelected = null;
    component.onItemClick(event as ItemClickEvent);
    expect(searchFacade.selectSchedule).toHaveBeenCalledWith('parent1', 'testSchedulePath');
    expect(searchFacade.clearSelectedProductsWithFiles).toHaveBeenCalled();
  });

  it('should exist node previousNodeSelected', () => {
    const event: Partial<ItemClickEvent> = {
      itemData: { schedulePath: 'testSchedulePath', parentId: 'parent1' },
    };
    const mockPreviousNode = document.createElement('div');
    mockPreviousNode.classList.add('active');
    component.previousNodeSelected = mockPreviousNode;
    component.onItemClick(event as ItemClickEvent);
    expect(searchFacade.selectSchedule).toHaveBeenCalledWith('parent1', 'testSchedulePath');
    expect(mockPreviousNode.classList.contains('active')).toBe(false);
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

   describe('handle toggle method', () => {
    it('should set selectedButton, isBasicActive, isLoading and call facade, refreshTreeView, emit event for Basic', () => {
      const refreshSpy = jest.spyOn(component, 'refreshTreeView');
      const emitSpy = jest.spyOn(component.treeViewChanged, 'emit');
      const event: ToggleButton = { label: 'Basic', isSelected: true };

      component.toggle(event);

      expect(component.selectedButton).toBe(event);
      expect(component.isBasicActive).toBe(true);
      expect(component.isLoading).toBe(true);
      expect(searchFacade.toggleTreeViewStuctureButton).toHaveBeenCalledWith(true);
      expect(refreshSpy).toHaveBeenCalled();
      expect(emitSpy).toHaveBeenCalled();
    });

    it('should set selectedButton, isBasicActive, isLoading and call facade, refreshTreeView, emit event for Advanced', () => {
      const refreshSpy = jest.spyOn(component, 'refreshTreeView');
      const emitSpy = jest.spyOn(component.treeViewChanged, 'emit');
      const event: ToggleButton = { label: 'Advanced', isSelected: true };

      component.toggle(event);

      expect(component.selectedButton).toBe(event);
      expect(component.isBasicActive).toBe(false);
      expect(component.isLoading).toBe(true);
      expect(searchFacade.toggleTreeViewStuctureButton).toHaveBeenCalledWith(false);
      expect(refreshSpy).toHaveBeenCalled();
      expect(emitSpy).toHaveBeenCalled();
    });
   });
});
