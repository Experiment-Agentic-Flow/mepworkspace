/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTreeViewComponent, DxTreeViewModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FittingTreeViewComponent } from './fitting-tree-view.component';
import { Store } from '@ngrx/store';
import { ToolBeltState, initialState } from '../../../+state/tool-belt.reducer';
import { provideMockStore } from '@ngrx/store/testing';
import { FittingTreeView } from '../../../models/fitting-tree-view-vm';
import { of } from 'rxjs';
import { FITTING_TREE_VIEW_FACADE_TOKEN } from '../../../../../../../toolbelt/data-access/src/lib/domain/facades-models/fitting-tree-view-facade-interface';
import { FittingTreeViewFacade } from '../../../+state/fitting-tree-view/fitting-tree-view-facade';
import { CommonModule } from '@angular/common';
import { MockModule } from 'ng-mocks';

describe('FittingTreeViewComponent', () => {
  let component: FittingTreeViewComponent;
  let fixture: ComponentFixture<FittingTreeViewComponent>;
  let store: Store<ToolBeltState>;
  let facade = <FittingTreeViewFacade>{};
  facade.getTreeViewItems = jest.fn().mockReturnValue(of([]));
  facade.updateSelectorForResult = jest.fn().mockReturnValue(of([]));
  facade.getResultInformationFromTreeViewFolder = jest.fn().mockReturnValue(of([]));
  facade.updateTreeViewNodeOnExpansionChanged = jest.fn().mockReturnValue(of([]));
  facade.getLocalStorageUpdate = jest.fn().mockReturnValue(of([]));
  facade.setFittingTreeViewInstance = jest.fn().mockReturnValue(of([]));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FittingTreeViewComponent],
      imports: [CommonModule, MockModule(DxTreeViewModule)],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideMockStore({
          initialState,
        }),
        { provide: FITTING_TREE_VIEW_FACADE_TOKEN, useValue: facade },
      ],

    }).compileComponents();
    store = TestBed.inject(Store);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FittingTreeViewComponent);
    component = fixture.componentInstance;
    component.subscription = { unsubscribe: jest.fn() } as any;

    const mockTreeViewInstance = {
      on: jest.fn()
    };
    const mockTreeViewComponent = {
      instance: { on: jest.fn() } 
    } as any;

    component.treeView = mockTreeViewComponent;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set up itemExpanded and itemCollapsed event handlers in ngAfterViewInit', () => {
    component.ngAfterViewInit();

    expect(component.treeView.instance.on).toHaveBeenCalledWith('itemExpanded', expect.any(Function));
    expect(component.treeView.instance.on).toHaveBeenCalledWith('itemCollapsed', expect.any(Function));
  });

  it('should call handleItemAction with correct arguments when itemExpanded event is triggered', () => {
    const handleItemActionSpy = jest.spyOn(component, 'handleItemAction');
    component.ngAfterViewInit();
    const itemExpandedCallback = (component.treeView.instance.on as jest.Mock).mock.calls[0][1];

    const mockEvent = { item: 'mockItem' };
    itemExpandedCallback(mockEvent);

    expect(handleItemActionSpy).toHaveBeenCalledWith(mockEvent, 'expand');
  });

  it('should call handleItemAction with correct arguments when itemCollapsed event is triggered', () => {
    const handleItemActionSpy = jest.spyOn(component, 'handleItemAction');
    component.ngAfterViewInit();
    const itemCollapsedCallback = (component.treeView.instance.on as jest.Mock).mock.calls[1][1];

    const mockEvent = { item: 'mockItem' };
    itemCollapsedCallback(mockEvent);

    expect(handleItemActionSpy).toHaveBeenCalledWith(mockEvent, 'collapse');
  });

  it('should call getLocalStorageUpdate on init', () => {
    const spy = jest.spyOn(facade, 'getLocalStorageUpdate');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should initialize with default values', () => {
    expect(component.dataSource).toBeDefined();
    expect(component.onItemExpanded).toBeDefined();
    expect(component.ngOnInit).toBeDefined();
  });

  it('should call GetTreeViewRootDirectory when ngOnInit is called', () => {
    const spy = jest.spyOn(component.fittingTreeViewFacade, 'getTreeViewItems');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should call UpdateTreeViewNodeOnExpansionChanged for Custom when onItemExpanded is called', () => {
    const spy = jest.spyOn(component.fittingTreeViewFacade, 'updateSelectorForResult');
    const item = {
      itemData: {
        id: "C:\\ProgramData\\BuildingData\\SysQueContent2022\\Imperial\\Custom\\",
        text: 'test',
        expanded: false,
        scheduleID: null,
        image: 'test',
        isFolder: false,
        items: [
          {
            id: "C:\\ProgramData\\BuildingData\\SysQueContent2022\\Imperial\\Assemblies\\",
            text: 'test',
            expanded: false,
            scheduleID: null,
            image: 'test',
            isFolder: false,
            items: []
          }
        ]
      } as FittingTreeView
    };
    component.onItemExpanded(item);
    expect(spy).toHaveBeenCalled();
  });

  it('should call UpdateTreeViewNodeOnExpansionChanged for Assemblies when onItemExpanded is called', () => {
    const spy = jest.spyOn(component.fittingTreeViewFacade, 'updateSelectorForResult');
    const item = {
      itemData: {
        id: "C:\\ProgramData\\BuildingData\\SysQueContent2022\\Imperial\\Assemblies\\",
        text: 'test',
        expanded: false,
        scheduleID: null,
        image: 'test',
        isFolder: false,
        items: [
          {
            id: "C:\\ProgramData\\BuildingData\\SysQueContent2022\\Imperial\\Assemblies\\",
            text: 'test',
            expanded: false,
            scheduleID: null,
            image: 'test',
            isFolder: false,
            items: []
          }
        ]
      } as FittingTreeView
    };
    component.onItemExpanded(item);
    expect(spy).toHaveBeenCalled();
  });

  it('should call GetResultInformationFromTreeViewFolder for folder when onItemClick is called', () => {
    const spy = jest.spyOn(component.fittingTreeViewFacade, 'getResultInformationFromTreeViewFolder');
    const item = {
      itemData: {
        id: "C:\\ProgramData\\BuildingData\\SysQueContent2022\\Imperial\\Assemblies\\",
        text: 'test',
        expanded: false,
        scheduleID: null,
        image: 'test',
        isFolder: true,
        items: [
          {
            id: "C:\\ProgramData\\BuildingData\\SysQueContent2022\\Imperial\\Assemblies\\",
            text: 'test',
            expanded: false,
            scheduleID: null,
            image: 'test',
            isFolder: true,
            items: []
          }
        ]
      } as FittingTreeView
    };
    component.onItemClick(item);
    expect(spy).toHaveBeenCalled();
  });

  it('should call GetResultInformationFromTreeViewFolder for file when onItemClick is called', () => {
    const spy = jest.spyOn(component.fittingTreeViewFacade, 'getResultInformationFromTreeViewFolder');
    const item = {
      itemData: {
        id: "C:\\ProgramData\\BuildingData\\SysQueContent2022\\Imperial\\Assemblies\\",
        text: 'test',
        expanded: false,
        scheduleID: null,
        image: 'test',
        isFolder: false,
        items: [
          {
            id: "C:\\ProgramData\\BuildingData\\SysQueContent2022\\Imperial\\Assemblies\\",
            text: 'test',
            expanded: false,
            scheduleID: null,
            image: 'test',
            isFolder: false,
            items: []
          }
        ]
      } as FittingTreeView
    };
    component.onItemClick(item);
    expect(spy).toHaveBeenCalled();
  });

  it('should call GetResultInformationFromTreeViewFolder when onItemCollapsed is called', () => {
    const spy = jest.spyOn(component.fittingTreeViewFacade, 'getResultInformationFromTreeViewFolder');
    component.treeView = {
      instance: {
        collapseItem: jest.fn(),
      } as any,
    } as any;
  
    const colapseSpy = jest.spyOn(component.treeView.instance, 'collapseItem');
    const childNodes = [
      { id: '1', expanded: true },
      { id: '2', expanded: true },
    ];
    const event = {
      node: {
        itemData: {
          items: childNodes,
        },
      },
    };
    component.onItemCollapsed(event);
    expect(spy).toHaveBeenCalled();
    childNodes.forEach((child) => {
      expect(child.expanded).toBe(false);
      expect(colapseSpy).toHaveBeenCalledWith(child.id);
    });
  });

  it('should return item on expandItem', async () => {
    const item = {
      id: '1',
      scheduleID: 'test',
      items: [{
        id: '1',
        scheduleID: 'test',
        expanded: true
      }]
    } as FittingTreeView;
    jest.spyOn(facade, 'updateTreeViewNodeOnExpansionChanged').mockReturnValue(Promise.resolve(item));
    const result = await component.expandItem(item);
    expect(result).toEqual(item);
  });

  it('should scroll when showInEnclosingFolder is called', () => {
    component.treeView = {
      instance: {
        collapseItem: jest.fn(),
        scrollToItem: jest.fn(),
      } as any,
    } as any;
    const spy = jest.spyOn(component.treeView.instance, 'scrollToItem');
    const item = { id: '1' } as FittingTreeView;
    component.showInEnclosingFolder(item);
    expect(spy).toHaveBeenCalledWith(item);
  });

  it('should call setFittingTreeViewInstance on init', () => {
    const spy = jest.spyOn(facade, 'setFittingTreeViewInstance');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should call unsubscribe ngOnDestroy', () => {
    const spy = jest.spyOn(component.subscription, 'unsubscribe');
    component.ngOnDestroy();
    expect(spy).toHaveBeenCalled();
  }
  );

});