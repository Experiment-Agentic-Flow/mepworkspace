/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { AddFittingModeComponent } from './add-fitting-mode.component';
import { GlobalConstants } from '../../constants/global-constants';
import { initialState } from '../../+state/tool-belt.reducer';
import { ADD_FITTING_MODE_FACADE_TOKEN, IAddFittingModeFacade } from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/add-fitting-mode-facade-interface'; import { provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import { FittingTreeViewComponent } from '../add-fitting-tab/fitting-tree-view/fitting-tree-view.component';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { FittingTreeView } from '../../models/fitting-tree-view-vm';

describe('AddFittingPopupComponent', () => {
  let component: AddFittingModeComponent;
  let fixture: ComponentFixture<AddFittingModeComponent>;
  let addEventListenerSpy: jest.SpyInstance;
  let removeEventListenerSpy: jest.SpyInstance;
  let facade = <IAddFittingModeFacade>{};
  let mockFacade: any;
  let mockTabPanel: any;
  let mockTreeView: any;

  beforeEach(async () => {
    mockFacade = {
      getFittingTreeViewInstance: () => of(mockTreeView),
      };

    mockTabPanel = {
      addFittingtabPanel: {
        dxTabPanel: {
          instance: {
            option: jest.fn()
          }
        }
      }
    };

    mockTreeView = {
      instance: {
        option: jest.fn(),
        selectItem: jest.fn()
      },
      expandItem: jest.fn(),
      onItemClick: jest.fn(),
      showInEnclosingFolder: jest.fn(),
      treeView: {
        instance: {
          option: jest.fn(),
          selectItem: jest.fn()
        }
      }
    } as unknown as FittingTreeViewComponent;


    await TestBed.configureTestingModule({
      declarations: [AddFittingModeComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideMockStore({
          initialState,
        }),
        { provide: ADD_FITTING_MODE_FACADE_TOKEN, useValue: facade },
        { provide: FittingTreeViewComponent, useValue: mockTreeView },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddFittingModeComponent);
    component = fixture.componentInstance;
    component.isManageMode = false;

    component.fittingTreeView = mockTreeView;

    addEventListenerSpy = jest.spyOn(window, 'addEventListener');
    removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');
    fixture.detectChanges();
  });

  afterEach(() => {
    addEventListenerSpy.mockRestore();
    removeEventListenerSpy.mockRestore();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should add storage event listener on init', () => {
    component.ngOnInit();

    expect(addEventListenerSpy).toHaveBeenCalledWith('storage', expect.any(Function));
  });

  it('should remove storage event listener on destroy', () => {
    component.ngOnDestroy();

    expect(removeEventListenerSpy).toHaveBeenCalledWith('storage', expect.any(Function));
  });

  it('should set warningMessage to correct value when storage event is dispatched', () => {
    const warningMessage = 'Test warning message';
    const event = new StorageEvent('storage', {
      key: GlobalConstants.ADD_TO_SYSTEM_ALERT,
      newValue: JSON.stringify(warningMessage),
    });

    component.handleStorageEvent(event);

    expect(component.warningMessage).toBe(warningMessage);
  });

  it('should set isManageMode input property', () => {
    component.isManageMode = true;
    expect(component.isManageMode).toBe(true);
  });

  it('should emit notifyDoneClick event on onDoneClick call', () => {
    const spy = jest.spyOn(component.notifyDoneClick, 'emit');
    component.onDoneClick();
    expect(spy).toHaveBeenCalled();
  });

  it('should set warningMessage to empty string when onDismissClick is called', () => {
    component.warningMessage = 'Some warning message';

    component.onDismissClick();

    expect(component.warningMessage).toBe('');
  });

  it('should switch to the second tab and perform other actions', () => {
    const item = { itemPath: 'text' } as Item;
    const parentItem = {
      id: 'id',
      text: 'text',
      items: [
        {
          id: 'id',
          text: 'text',
          items: [],
          expanded: false,
          isFolder: false,
          image: 'image',
          scheduleID: 'scheduleID',
          fittingEntryID: 1,
          manufacturerName: 'manufacturerName',
          fittingIDNumber: 'fittingIDNumber'
        } as FittingTreeView
      ],
      expanded: false,
      isFolder: false,
      image: 'image',
      scheduleID: 'scheduleID',
      fittingEntryID: 1,
      manufacturerName: 'manufacturerName',
      fittingIDNumber: 'fittingIDNumber'
    } as FittingTreeView;

    // Assign mock facade and tabPanel to the component
    mockFacade.getTreeViewItem = jest.fn().mockReturnValue(parentItem);
    (component as any).facade = mockFacade;
    component.tabPanel = mockTabPanel;
 
    jest.spyOn(component.fittingTreeView.treeView.instance, 'option');
   
    jest.spyOn(component.fittingTreeView, 'expandItem').mockReturnValue(parentItem);

    // Call the method
    component.onShowInEnclosingFolder(item);

    // Expectations
    expect(component.tabPanel.addFittingtabPanel.dxTabPanel.instance.option).toHaveBeenCalledWith('selectedIndex', 1);
    expect(mockFacade.getTreeViewItem).toHaveBeenCalled();
    expect(component.fittingTreeView.expandItem).toHaveBeenCalledWith(parentItem);
    expect(component.fittingTreeView.treeView.instance.option).toHaveBeenCalledWith('items', component.fittingTreeView.dataSource);
    expect(component.fittingTreeView.onItemClick).toHaveBeenCalled();
    expect(component.fittingTreeView.treeView.instance.selectItem).toHaveBeenCalled();
    expect(component.fittingTreeView.showInEnclosingFolder).toHaveBeenCalled();
  });
});