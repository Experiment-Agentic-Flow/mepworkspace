import { ComponentFixture, TestBed } from '@angular/core/testing';
import {  DxButtonModule, DxSelectBoxModule, DxTreeViewModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FittingTreeViewComponent } from './fitting-tree-view.component';
import { Store } from '@ngrx/store';
import { ToolBeltState, initialState } from '../../../+state/tool-belt.reducer';
import { provideMockStore } from '@ngrx/store/testing';
import { FittingTreeView } from '../../../models/fitting-tree-view-vm';
import { of } from 'rxjs';
import { FITTING_TREE_VIEW_FACADE_TOKEN } from '../../../../../../../toolbelt/data-access/src/lib/domain/facades-models/fitting-tree-view-facade-interface';
import { FittingTreeViewFacade } from '../../../+state/fitting-tree-view/fitting-tree-view-facade';

describe('CurateSearchComponent', () => {
  let component: FittingTreeViewComponent;
  let fixture: ComponentFixture<FittingTreeViewComponent>;
  let store: Store<ToolBeltState>;
  let facade= <FittingTreeViewFacade> { };
  facade.getTreeViewItems = jest.fn().mockReturnValue(of([]));
  facade.updateSelectorForResult = jest.fn().mockReturnValue(of([]));
  facade.GetResultInformationFromTreeViewFolder = jest.fn().mockReturnValue(of([]));
  facade.updateTreeViewNodeOnExpansionChanged = jest.fn().mockReturnValue(of([]));
  facade.getLocalStorageUpdate = jest.fn().mockReturnValue(of([]));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FittingTreeViewComponent],
      imports: [DxSelectBoxModule, DxButtonModule, DxTreeViewModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideMockStore({
          initialState,
        }),
        { provide: FITTING_TREE_VIEW_FACADE_TOKEN, useValue: facade },
      ],

    }).compileComponents();
    store = TestBed.inject(Store);
    fixture = TestBed.createComponent(FittingTreeViewComponent);
    component = fixture.componentInstance;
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
  
  // it('should call UpdateTreeViewNodeOnExpansionChanged when onItemExpanded is called', () => {
  //   const spy = jest.spyOn(component.store, 'dispatch');
  //   jest.spyOn(component.store, 'select').mockReturnValue(of({
  //     id: 'test',
  //     text: 'test',
  //     expanded: false,
  //     scheduleID: 'test',
  //     items: [
  //       {  id: 'test',
  //       text: 'test',
  //       expanded: false,
  //       scheduleID: 'test',
  //       items: []
  //     }
  //     ]
  //   } as FittingTreeView));
  //   const item = {  
  //     itemData: {
  //     id: 'test',
  //     text: 'test',
  //     expanded: false,
  //     scheduleID: 'test',
  //     items: [
  //       {  id: 'test',
  //       text: 'test',
  //       expanded: false,
  //       scheduleID: 'test',
  //       items: []
  //     }
  //     ]
  //    } as FittingTreeView};
  //   component.onItemExpanded(item);
  //   expect(spy).toHaveBeenCalled();
  // });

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
     } as FittingTreeView};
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
     } as FittingTreeView};
    component.onItemExpanded(item);
    expect(spy).toHaveBeenCalled();
  });


  it('should call GetResultInformationFromTreeViewFolder for folder when onItemClick is called', () => {
    const spy = jest.spyOn(component.fittingTreeViewFacade, 'GetResultInformationFromTreeViewFolder');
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
     } as FittingTreeView};
    component.onItemClick(item);
    expect(spy).toHaveBeenCalled();
  });

  it('should call GetResultInformationFromTreeViewFolder for file when onItemClick is called', () => {
    const spy = jest.spyOn(component.fittingTreeViewFacade, 'GetResultInformationFromTreeViewFolder');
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
     } as FittingTreeView};
    component.onItemClick(item);
    expect(spy).toHaveBeenCalled();
  });

  it('should call GetResultInformationFromTreeViewFolder when onItemCollapsed is called', () => {
    const spy = jest.spyOn(component.fittingTreeViewFacade, 'GetResultInformationFromTreeViewFolder');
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
     } as FittingTreeView};
    component.onItemCollapsed(item);
    expect(spy).toHaveBeenCalled();
  });

});