/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTreeViewComponent } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { FittingTreeViewComponent } from './fitting-tree-view.component';
import { initialState } from '../../../+state/tool-belt.reducer';
import { provideMockStore } from '@ngrx/store/testing';
import { FittingTreeView } from '../../../models/fitting-tree-view-vm';
import { of } from 'rxjs';
import { FITTING_TREE_VIEW_FACADE_TOKEN } from '../../../../../../../toolbelt/data-access/src/lib/domain/facades-models/fitting-tree-view-facade-interface';
import { CommonModule } from '@angular/common';
import { MockComponent } from 'ng-mocks';

class MockDxTreeViewComponent {
  instance: any;

  constructor() {
    this.instance = {
      on: jest.fn(),
      collapseAll: jest.fn(),
      option: jest.fn(),
      scrollToItem: jest.fn(),
      collapseItem: jest.fn(),
      unselectAll: jest.fn(),
      unselectItem: jest.fn(),
    };
  }
}

// Mock class for FittingTreeViewFacade
class MockFittingTreeViewFacade {
  getTreeViewItems = jest.fn().mockReturnValue(of([]));
  getLocalStorageUpdate = jest.fn().mockReturnValue(of(''));
  setFittingTreeViewInstance = jest.fn();
  updateSelectorForResult = jest.fn();
  getResultInformationFromTreeViewFolder = jest.fn();
  updateTreeViewNodeOnExpansionChanged = jest.fn().mockResolvedValue({ id: '', items: [] });
}

describe('FittingTreeViewComponent', () => {
  let component: FittingTreeViewComponent;
  let fixture: ComponentFixture<FittingTreeViewComponent>;
  let facade: MockFittingTreeViewFacade;
  let mockTreeView: MockDxTreeViewComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FittingTreeViewComponent, MockComponent(DxTreeViewComponent)],
      imports: [CommonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideMockStore({ initialState }),
        { provide: FITTING_TREE_VIEW_FACADE_TOKEN, useClass: MockFittingTreeViewFacade },
        { provide: DxTreeViewComponent, useClass: MockDxTreeViewComponent },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FittingTreeViewComponent);
    component = fixture.componentInstance;
    facade = TestBed.inject(FITTING_TREE_VIEW_FACADE_TOKEN) as any;
    mockTreeView = TestBed.inject(DxTreeViewComponent) as any;
    mockTreeView = {
      instance: {
        collapseItem: jest.fn(),
        on: jest.fn(),
      },
    };

    component.treeView = mockTreeView as any;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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
        id: 'C:\\ProgramData\\BuildingData\\SysQueContent2022\\Imperial\\Custom\\',
        text: 'test',
        expanded: false,
        scheduleID: null,
        image: 'test',
        isFolder: false,
        items: [
          {
            id: 'C:\\ProgramData\\BuildingData\\SysQueContent2022\\Imperial\\Assemblies\\',
            text: 'test',
            expanded: false,
            scheduleID: null,
            image: 'test',
            isFolder: false,
            items: [],
          },
        ],
      } as FittingTreeView,
    };
    component.onItemExpanded(item);
    expect(spy).toHaveBeenCalled();
  });

  it('should call UpdateTreeViewNodeOnExpansionChanged for Assemblies when onItemExpanded is called', () => {
    const spy = jest.spyOn(component.fittingTreeViewFacade, 'updateSelectorForResult');
    const item = {
      itemData: {
        id: 'C:\\ProgramData\\BuildingData\\SysQueContent2022\\Imperial\\Assemblies\\',
        text: 'test',
        expanded: false,
        scheduleID: null,
        image: 'test',
        isFolder: false,
        items: [
          {
            id: 'C:\\ProgramData\\BuildingData\\SysQueContent2022\\Imperial\\Assemblies\\',
            text: 'test',
            expanded: false,
            scheduleID: null,
            image: 'test',
            isFolder: false,
            items: [],
          },
        ],
      } as FittingTreeView,
    };
    component.onItemExpanded(item);
    expect(spy).toHaveBeenCalled();
  });

  it('should call GetResultInformationFromTreeViewFolder for folder when onItemClick is called', () => {
    const spy = jest.spyOn(component.fittingTreeViewFacade, 'getResultInformationFromTreeViewFolder');
    component.treeView = {
      instance: {
        unselectAll: jest.fn(),
      } as any,
    } as any;
    const item = {
      itemData: {
        id: 'C:\\ProgramData\\BuildingData\\SysQueContent2022\\Imperial\\Assemblies\\',
        text: 'test',
        expanded: false,
        scheduleID: null,
        image: 'test',
        isFolder: true,
        items: [
          {
            id: 'C:\\ProgramData\\BuildingData\\SysQueContent2022\\Imperial\\Assemblies\\',
            text: 'test',
            expanded: false,
            scheduleID: null,
            image: 'test',
            isFolder: true,
            items: [],
          },
        ],
      } as FittingTreeView,
    };
    component.onItemClick(item);
    expect(spy).toHaveBeenCalled();
  });

  it('should call onItemExpanded with the correct node when action is expand', async () => {
    const itemData = {
      id: 'C:\\ProgramData\\BuildingData\\SysQueContent2022\\Imperial\\Assemblies\\',
      text: 'test',
      expanded: false,
      scheduleID: null,
      image: 'test',
      isFolder: true,
      items: [
        {
          id: 'C:\\ProgramData\\BuildingData\\SysQueContent2022\\Imperial\\Assemblies\\',
          text: 'test',
          expanded: false,
          scheduleID: null,
          image: 'test',
          isFolder: true,
          items: [],
        },
      ],
    } as FittingTreeView;
    const node = {
      id: 1,
      itemData: itemData,
      items: [
        { image: 'image1', isFolder: false },
        { image: null, isFolder: true },
      ],
    };
    const event = { node };
    const spy = jest.spyOn(component, 'onItemExpanded');

    await component.handleItemAction(event, 'expand');

    expect(spy).toHaveBeenCalledWith(node);
  });

  it('should call onItemCollapsed with the correct node when action is collapse', async () => {
    const itemData = {
      id: 'C:\\ProgramData\\BuildingData\\SysQueContent2022\\Imperial\\Assemblies\\',
      text: 'test',
      expanded: false,
      scheduleID: null,
      image: 'test',
      isFolder: true,
      items: [],
    } as FittingTreeView;
    const node = {
      id: 1,
      itemData: itemData,
      items: [
        { image: 'image1', isFolder: false },
        { image: null, isFolder: true },
      ],
    };
    const event = { node };
    const spy = jest.spyOn(component, 'onItemCollapsed');
    jest.spyOn(mockTreeView.instance, 'collapseItem');

    await component.handleItemAction(event, 'collapse');

    expect(spy).toHaveBeenCalledWith(node);
  });

  it('should call GetResultInformationFromTreeViewFolder for file when onItemClick is called', () => {
    const spy = jest.spyOn(component.fittingTreeViewFacade, 'getResultInformationFromTreeViewFolder');
    component.treeView = {
      instance: {
        unselectAll: jest.fn(),
      } as any,
    } as any;
    const item = {
      itemData: {
        id: 'C:\\ProgramData\\BuildingData\\SysQueContent2022\\Imperial\\Assemblies\\',
        text: 'test',
        expanded: false,
        scheduleID: null,
        image: 'test',
        isFolder: false,
        items: [
          {
            id: 'C:\\ProgramData\\BuildingData\\SysQueContent2022\\Imperial\\Assemblies\\',
            text: 'test',
            expanded: false,
            scheduleID: null,
            image: 'test',
            isFolder: false,
            items: [],
          },
        ],
      } as FittingTreeView,
    };
    component.onItemClick(item);
    expect(spy).toHaveBeenCalled();
  });

  it('should call GetResultInformationFromTreeViewFolder when onItemCollapsed is called', () => {
    const spy = jest.spyOn(component.fittingTreeViewFacade, 'getResultInformationFromTreeViewFolder');
    component.treeView = {
      instance: {
        collapseItem: jest.fn(),
        unselectItem: jest.fn(),
      } as any,
    } as any;

    const colapseSpy = jest.spyOn(component.treeView.instance, 'collapseItem');
    const childNodes = [
      { id: '1', expanded: true },
      { id: '2', expanded: true },
    ];
    const event = {
      itemData: {
        items: childNodes,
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
      items: [
        {
          id: '1',
          scheduleID: 'test',
          expanded: true,
        },
      ],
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
});
