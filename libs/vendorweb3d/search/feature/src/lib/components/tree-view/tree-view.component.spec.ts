import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTreeViewComponent } from 'devextreme-angular';
import { TreeViewComponent } from './tree-view.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { SearchService } from '../../services/search.service';
import { of } from 'rxjs';
import { ItemExpandedEvent, ItemCollapsedEvent, ItemClickEvent, ItemRenderedEvent } from 'devextreme/ui/tree_view';
import { EventInfo } from 'devextreme/events';
import { ActivatedRoute } from '@angular/router';
import { SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';
import { MOCKED_SCHEDULE } from '@hcworkspace/vendorweb3d/search/model';
import { DxTreeViewTypes } from 'devextreme-angular/ui/tree-view';

class Vendorweb3dSearchFacadeStub {
  treeData$ = of([]);
  selectSchedule = jest.fn();
  selectSchedule$ = of({});
  setSearchBreadcrumbs = jest.fn();
  resetToggleTreeView = jest.fn();
}

class SearchServiceStub {
  getChildren = jest.fn().mockReturnValue([]);
  loadTreeData = jest.fn();
  resetTreeView = of(false);
  setResetTreeView = jest.fn();
}

describe('TreeViewComponent', () => {
  let component: TreeViewComponent;
  let fixture: ComponentFixture<TreeViewComponent>;
  let searchFacade: Vendorweb3dSearchFacadeStub;
  let searchService: SearchServiceStub;
  let mockActivatedRoute: any;

  beforeEach(async () => {
    mockActivatedRoute = {
      queryParams: of({ showCategories: true }),
    };

    await TestBed.configureTestingModule({
      declarations: [TreeViewComponent, DxTreeViewComponent],
      providers: [
        { provide: Vendorweb3dSearchFacade, useClass: Vendorweb3dSearchFacadeStub },
        { provide: SearchService, useClass: SearchServiceStub },
        {
          provide: ActivatedRoute,
          useValue: mockActivatedRoute,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TreeViewComponent);
    component = fixture.componentInstance;

    searchFacade = TestBed.inject(Vendorweb3dSearchFacade) as unknown as Vendorweb3dSearchFacadeStub;
    searchService = TestBed.inject(SearchService) as unknown as SearchServiceStub;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call unselectAll on ngOnInit', () => {
    const unselectAllSpy = jest.spyOn(component, 'unselectAll');
    component.ngOnInit();
    expect(unselectAllSpy).toHaveBeenCalled();
  });

  it('should subscribe to resetTreeView and call unselectAll when resetTreeView emits true', () => {
    const unselectAllSpy = jest.spyOn(component, 'unselectAll');
    searchService.resetTreeView = of(true);
    component.ngOnInit();
    searchService.setResetTreeView(true);
    expect(unselectAllSpy).toHaveBeenCalled();
  });

  it('should call subscribeToScheduleState', () => {
    jest.spyOn(component, 'subscribeToScheduleState');
    mockActivatedRoute.queryParams = of({ showCategories: true, mode: SearchViewModes.TreeView });
    component.ngOnInit();
    expect(component.subscribeToScheduleState).toHaveBeenCalled();
  });

  it('should call unselectAll and collapseAll on treeView instance', () => {
    component.treeView = {
      instance: {
        unselectAll: jest.fn(),
        collapseAll: jest.fn(),
      },
    } as any;

    component.unselectAll();
    expect(component.treeView.instance.unselectAll).toHaveBeenCalled();
    expect(component.treeView.instance.collapseAll).toHaveBeenCalled();
  });

  it('should set initialPath and activeSchedulePath', () => {
    searchFacade.selectSchedule$ = of(MOCKED_SCHEDULE);
    mockActivatedRoute.queryParams = of({ showCategories: true, mode: SearchViewModes.TreeView });
    const splittedPath = MOCKED_SCHEDULE.path.split('/');
    component.ngOnInit();
    expect(component.activeSchedulePath).toBe(MOCKED_SCHEDULE.schedulePath);
    expect(component.initialPath).toStrictEqual(splittedPath);
  });

  it('should not throw error if treeView is undefined in unselectAll', () => {
    component.treeView = undefined;
    expect(() => component.unselectAll()).not.toThrow();
  });

  it('should call searchService.getChildren in createChildren', async () => {
    const mockParentNode = { itemData: { id: '0' } };
    const mockNodeData = [{ folders: [] }];
    searchFacade.treeData$ = of(mockNodeData);
    const result = await component.createChildren(mockParentNode);
    expect(searchService.getChildren).toHaveBeenCalledWith(mockNodeData, mockParentNode);
    expect(result).toEqual([]);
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

  it('should call selectSchedule on item click if schedules exist', () => {
    const event: Partial<ItemClickEvent> = {
      itemData: { schedulePath: 'testSchedulePath', parentId: 'parent1' },
      itemElement: document.createElement('div'),
    };
    component.previousNodeSelected = null;
    component.onItemClick(event as ItemClickEvent);
    expect(searchFacade.selectSchedule).toHaveBeenCalledWith('parent1', 'testSchedulePath');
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

  it('should not call selectSchedule on item click if no schedules exist', () => {
    const event: Partial<ItemClickEvent> = {
      itemData: { schedules: null, parentId: 'parent1' },
    };
    component.onItemClick(event as ItemClickEvent);
    expect(searchFacade.selectSchedule).not.toHaveBeenCalled();
  });

  it('should call loadScheduleByExistPath if initialPath is set', () => {
    const mockChildren = [
      { id: '0', folders: [], schedulePath: null, parentId: '1', hasItems: true, text: 'test1', scheduleId: null },
      { id: '1', folders: [], schedulePath: null, parentId: '1', hasItems: true, text: 'test2', scheduleId: null },
      { id: '2', folders: [], schedulePath: null, parentId: '1', hasItems: true, text: 'test3', scheduleId: null },
    ];
    component['initialPath'] = ['0', '1', '2'];
    const loadScheduleByExistPathSpy = jest.spyOn(component as any, 'loadScheduleByExistPath');
    component['loadScheduleByExistPath'](mockChildren);
    expect(loadScheduleByExistPathSpy).toHaveBeenCalled();
  });

  it('should not call loadScheduleByExistPath if initialPath is an empty array', async () => {
    component['initialPath'] = [];
    const mockParentNode = { itemData: { id: '0' } };
    const mockChildren = [{ id: '0', folders: [] }];

    const loadScheduleByExistPathSpy = jest.spyOn(component as any, 'loadScheduleByExistPath');

    searchFacade.treeData$ = of(mockChildren);

    await component.createChildren(mockParentNode);

    expect(loadScheduleByExistPathSpy).not.toHaveBeenCalled();
  });

  it('should call ngOnDestroy and unsubscribe', () => {
    const unsubscribeSpy = jest.spyOn(component['unsubscribe'], 'next');
    component.ngOnDestroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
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

  it('should add "active" class to itemElement if scheduleId matches activeScheduleId', () => {
    const event: ItemRenderedEvent & EventInfo<any> = {
      itemData: { schedulePath: '123' },
      itemElement: document.createElement('div'),
      component: null,
      element: null,
    };

    component.activeSchedulePath = '123';
    component.onItemRendered(event);

    expect(event.itemElement.classList.contains('active')).toBeTruthy();
    expect(component.previousNodeSelected).toBe(event.itemElement);
  });

  it('should not add "active" class to itemElement if scheduleId does not match activeScheduleId', () => {
    const event: ItemRenderedEvent & EventInfo<any> = {
      itemData: { schedulePath: '456' },
      itemElement: document.createElement('div'),
      component: null,
      element: null,
    };

    component.activeSchedulePath = '123';
    component.onItemRendered(event);

    expect(event.itemElement.classList.contains('active')).toBeFalsy();
    expect(component.previousNodeSelected).toBeUndefined();
  });
});
