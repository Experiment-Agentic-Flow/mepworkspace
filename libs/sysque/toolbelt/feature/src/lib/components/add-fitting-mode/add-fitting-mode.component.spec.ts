/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { AddFittingModeComponent } from './add-fitting-mode.component';
import { GlobalConstants } from '../../constants/global-constants';
import { initialState } from '../../+state/tool-belt.reducer';
import {
  ADD_FITTING_MODE_FACADE_TOKEN,
  IAddFittingModeFacade,
} from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/add-fitting-mode-facade-interface';
import { provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import { FittingTreeViewComponent } from '../add-fitting-tab/fitting-tree-view/fitting-tree-view.component';
import { Item } from '../../../../../data-access/src/lib/domain/item';
import { FittingTreeView } from '../../models/fitting-tree-view-vm';
import { AddFittingPanelFrameComponent } from '../add-fitting-panel-frame/add-fitting-panel-frame.component';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { PastedItemsInfo } from '../../models/pasted-items-info';
import { SysQueCopyPasteService } from '../../../../../utils/src/lib/sysque-copy-paste/sysque-copy-paste.service';
import { CommonModule } from '@angular/common';
import { ResultContainerComponent } from '../result-container';
import { DxButtonComponent } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { AlertComponent } from '../../../../../../shared/ui/src/lib/components/alert';
import { AddFittingTabComponent } from '../add-fitting-tab/add-fitting-tab.component';

describe('AddFittingPopupComponent', () => {
  let component: AddFittingModeComponent;
  let fixture: ComponentFixture<AddFittingModeComponent>;
  let addEventListenerSpy: jest.SpyInstance;
  let removeEventListenerSpy: jest.SpyInstance;
  let facade = <IAddFittingModeFacade>{};
  let mockFacade: any;
  let mockTabPanel: any;
  let mockTreeView: any;
  let copyPasteService = new SysQueCopyPasteService();
  copyPasteService.setDuplicateItemsList = jest.fn();
  facade.updateLocalStorage = jest.fn();
  facade.executePasteItemsAction = jest.fn();

  const item1: Item = {
    descriptionInstance: 'Test Description',
    descriptionType: 'Test Description Type',
    angle: '45',
    connectors: '2',
    displayPosition: 'Test Position',
    manufacturer: 'Test Manufacturer',
    sizeRange: 'Test Size Range',
    serviceTypeColor: 'Test Service Color',
    shape: 'Test Shape',
    serviceType: 'Test Service Type',
    leadLength: '5',
    bendRadius: '2',
    id: '123',
    isDefault: false,
    image: '',
    isDisabled: false,
    tooltipItems: [],
    lengthTooltip: '10',
    name: 'Test Name',
    fittingType: 'Elbow',
    category: 'Test Category',
    unit: '',
    spacing: '',
    distFromFittings: '',
    distFromCoupling: '',
    distFromBeam: '',
    diameter: '',
    depth: '',
    width: '',
    errorHangerRodLength: '',
    errorHangerColor: '',
    rodDiameter: '',
    noOverride: false,
    tooltipVisible: true,
    itemType: '',
    isEditViewSettings: false,
    isHanger: '',
    isSysQueConnectOn: false,
    offsetType: '',
    bendType: '',
    specId: '',
    defaultFor: '',
    position: '',
    imageDescriptionType: ImageDescriptionType.INN,
    itemPath: '',
    centerRadius: '',
    height: '',
  };

  beforeEach(async () => {
    mockFacade = {
      getFittingTreeViewInstance: () => of(mockTreeView),
    };

    mockTabPanel = {
      addFittingtabPanel: {
        dxTabPanel: {
          instance: {
            option: jest.fn(),
          },
        },
      },
    };

    mockTreeView = {
      instance: {
        option: jest.fn(),
        selectItem: jest.fn(),
        on: jest.fn(),
      },
      expandItem: jest.fn(),
      onItemClick: jest.fn(),
      showInEnclosingFolder: jest.fn(),
      treeView: {
        instance: {
          option: jest.fn(),
          selectItem: jest.fn(),
          on: jest.fn(),
        },
      },
    } as unknown as FittingTreeViewComponent;

    await TestBed.configureTestingModule({
      declarations: [
        AddFittingModeComponent,
        MockComponent(AddFittingTabComponent),
        MockComponent(ResultContainerComponent),
        MockComponent(AddFittingPanelFrameComponent),
        MockComponent(AlertComponent),
        MockComponent(DxButtonComponent),
      ],
      imports: [CommonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideMockStore({
          initialState,
        }),
        { provide: ADD_FITTING_MODE_FACADE_TOKEN, useValue: facade },
        { provide: AddFittingPanelFrameComponent, useValue: { removeItem: jest.fn() } },
        { provide: FittingTreeViewComponent, useValue: mockTreeView },
        { provide: SysQueCopyPasteService, useValue: copyPasteService },
        provideZoneChangeDetection(),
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

  it('should switch to the second tab and perform other actions in onShowInEnclosingFolder', async () => {
    const item = { itemPath: 'path\\to\\item' } as Item;
    const parentItem = {
      id: 'id',
      text: 'text',
      items: [
        {
          id: 'id',
          text: 'item',
          items: [],
          expanded: false,
          isFolder: false,
          image: 'image',
          scheduleID: 'scheduleID',
          fittingEntryID: 1,
          manufacturerName: 'manufacturerName',
          fittingIDNumber: 'fittingIDNumber',
        } as FittingTreeView,
      ],
      expanded: false,
      isFolder: false,
      image: 'image',
      scheduleID: 'scheduleID',
      fittingEntryID: 1,
      manufacturerName: 'manufacturerName',
      fittingIDNumber: 'fittingIDNumber',
    } as FittingTreeView;

    // Assign mock facade and tabPanel to the component
    mockFacade.getTreeViewItem = jest.fn().mockReturnValue(parentItem);
    (component as any).facade = mockFacade;
    component.tabPanel = mockTabPanel;

    jest.spyOn(component.fittingTreeView.treeView.instance, 'option');
    jest.spyOn(component.fittingTreeView, 'expandItem').mockReturnValue(Promise.resolve(parentItem));
    jest.spyOn(component.fittingTreeView, 'showInEnclosingFolder');
    jest.spyOn(component.fittingTreeView, 'onItemClick');
    jest.spyOn(component.fittingTreeView.treeView.instance, 'selectItem');

    // Call the method
    await component.onShowInEnclosingFolder(item);

    // Expectations
    expect(component.tabPanel.addFittingtabPanel.dxTabPanel.instance.option).toHaveBeenCalledWith('selectedIndex', 1);
    expect(mockFacade.getTreeViewItem).toHaveBeenCalledWith(component.fittingTreeView.dataSource, 'path\\to');
    expect(component.fittingTreeView.expandItem).toHaveBeenCalledWith(parentItem);
    expect(component.fittingTreeView.treeView.instance.option).toHaveBeenCalledWith(
      'items',
      component.fittingTreeView.dataSource
    );
    expect(component.fittingTreeView.onItemClick).toHaveBeenCalledWith(parentItem.items[0]);
    expect(component.fittingTreeView.treeView.instance.selectItem).toHaveBeenCalledWith(parentItem.items[0]);
    expect(component.fittingTreeView.showInEnclosingFolder).toHaveBeenCalledWith(parentItem.items[0]);
  });

  it('should return early if parentItem is not found in onShowInEnclosingFolder', async () => {
    const item = { itemPath: 'path\\to\\item' } as Item;

    // Assign mock facade and tabPanel to the component
    mockFacade.getTreeViewItem = jest.fn().mockReturnValue(null);
    (component as any).facade = mockFacade;
    component.tabPanel = mockTabPanel;

    jest.spyOn(component.fittingTreeView.treeView.instance, 'option');
    jest.spyOn(component.fittingTreeView, 'expandItem');
    jest.spyOn(component.fittingTreeView, 'showInEnclosingFolder');
    jest.spyOn(component.fittingTreeView, 'onItemClick');
    jest.spyOn(component.fittingTreeView.treeView.instance, 'selectItem');

    // Call the method
    await component.onShowInEnclosingFolder(item);

    // Expectations
    expect(component.tabPanel.addFittingtabPanel.dxTabPanel.instance.option).toHaveBeenCalledWith('selectedIndex', 1);
    expect(mockFacade.getTreeViewItem).toHaveBeenCalledWith(component.fittingTreeView.dataSource, 'path\\to');
    expect(component.fittingTreeView.expandItem).not.toHaveBeenCalled();
    expect(component.fittingTreeView.treeView.instance.option).not.toHaveBeenCalled();
    expect(component.fittingTreeView.onItemClick).not.toHaveBeenCalled();
    expect(component.fittingTreeView.treeView.instance.selectItem).not.toHaveBeenCalled();
    expect(component.fittingTreeView.showInEnclosingFolder).not.toHaveBeenCalled();
  });

  it('should handle storage event for execute paste logic', () => {
    component.duplicateItemList = [];
    component.duplicateListIndex = 0;
    const warningMessage = 'Test warning message';
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.DuplicateItemsUpdate,
      newValue: JSON.stringify(warningMessage),
    });
    jest.spyOn(component, 'onShowDuplicateError');
    jest.spyOn(component, 'executePasteLogic');

    component.handleStorageEvent(event);

    expect(component.duplicateItemList).toBeNull();
    expect(component.duplicateListIndex).toBe(0);
    expect(component.replaceAll).toBeFalsy();
  });

  it('should handle storage event for duplicate items', () => {
    component.duplicateListIndex = 0;
    component.duplicateItemList = [
      {
        copiedItem: item1,
        isReplace: true,
        isReplaceAll: false,
        isCancel: false,
        srcSystemName: 'srcSelectedSystem',
        destSystemName: 'destSelectedSystem',
        category: 'someCategory',
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    const warningMessage = 'Test warning message';
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.DuplicateItemsUpdate,
      newValue: JSON.stringify(warningMessage),
    });
    jest.spyOn(component, 'onShowDuplicateError');
    jest.spyOn(component, 'getAlertInfo');

    component.handleStorageEvent(event);

    expect(component.itemName).toBe(item1.name);
    expect(component.currentItem).toBe(item1);
    expect(component.srcSelectedSystem).toBe('srcSelectedSystem');
    expect(component.destSelectedSystem).toBe('destSelectedSystem');
    expect(component.dialogTitle).toBe(GlobalConstants.ReplaceItemTitle);
    expect(component.dialogContent).toBe(GlobalConstants.ReplaceItemContent + item1.name + ' in destSelectedSystem?');
    expect(component.showDialog).toBeTruthy();
    expect(component.duplicateListIndex).toBe(1);
  });

  it('should set warningMessage, showAlert, and showDialog properties on onPasteError call', () => {
    jest.useFakeTimers();
    const event = 'Error message';

    component.onPasteError(event);

    expect(component.warningMessage).toBe(event);
    expect(component.showDialog).toBe(false);
  });

  it('should execute paste logic when duplicateListIndex is greater than duplicateItemList length', () => {
    // Arrange
    component.duplicateItemList = [];
    component.duplicateListIndex = 1;
    const executePasteLogicSpy = jest.spyOn(component, 'executePasteLogic');
    const spy = jest.spyOn(component.copyPasteService, 'setDuplicateItemsList');

    // Act
    component.onShowDuplicateError([]);

    // Assert
    expect(executePasteLogicSpy).toHaveBeenCalled();
  });

  it('should update local storage, set duplicateItemList, pasteItems, and replaceAll when duplicateItemList is null', () => {
    // Arrange
    const event: PastedItemsInfo[] = [
      {
        copiedItem: item1,
        isReplace: true,
        isReplaceAll: false,
        isCancel: false,
        srcSystemName: 'srcSelectedSystem',
        destSystemName: 'destSelectedSystem',
        category: 'someCategory',
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    jest.spyOn(component, 'getAlertInfo');

    // Act
    component.onShowDuplicateError(event);

    // Assert
    expect(component.itemName).toBe(item1.name);
    expect(component.currentItem).toBe(item1);
    expect(component.srcSelectedSystem).toBe('srcSelectedSystem');
    expect(component.destSelectedSystem).toBe('destSelectedSystem');
    expect(component.dialogTitle).toBe(GlobalConstants.ReplaceItemTitle);
    expect(component.dialogContent).toBe(GlobalConstants.ReplaceItemContent + item1.name + ' in destSelectedSystem?');
    expect(component.showDialog).toBeTruthy();
    expect(component.duplicateListIndex).toBe(1);
  });

  it('should set showAlert to false and call getAlertInfo when replaceAll is false', () => {
    // Arrange
    const event: PastedItemsInfo[] = [
      {
        isReplace: true,
        isReplaceAll: true,
        isCancel: false,
        srcSystemName: 'srcSelectedSystem',
        destSystemName: 'destSelectedSystem',
        category: 'category',
        copiedItem: item1,
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    jest.spyOn(component, 'getAlertInfo');
    component.replaceAll = false;

    // Act
    component.onShowDuplicateError(event);

    // Assert
    expect(component.getAlertInfo).toHaveBeenCalled();
  });

  it('should set alert info and increment duplicateListIndex on getAlertInfo call', () => {
    // Arrange
    component.duplicateItemList = [
      {
        isReplace: true,
        isReplaceAll: true,
        isCancel: false,
        srcSystemName: 'srcSelectedSystem',
        destSystemName: 'destSelectedSystem',
        category: 'category',
        copiedItem: item1,
        isDuplicate: false,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    component.duplicateListIndex = 0;

    // Act
    component.getAlertInfo();

    // Assert
    expect(component.itemName).toBe('Test Name');
    expect(component.currentItem).toBe(item1);
    expect(component.srcSelectedSystem).toBe('srcSelectedSystem');
    expect(component.destSelectedSystem).toBe('destSelectedSystem');
    expect(component.showDialog).toBe(true);
    expect(component.duplicateListIndex).toBe(1);
  });

  it('should execute paste logic', () => {
    // Arrange
    const mockItem1 = {
      isCancel: false,
      isReplace: false,
      isReplaceAll: false,
      copiedItem: item1,
      srcSystemName: 'System1',
      destSystemName: 'System2',
      category: 'Ladder Cable Tray',
      isDuplicate: false,
      destCategory: 'destCategory',
      isDestCustomContent: 'false',
    };
    const mockItem2 = {
      isCancel: true,
      isReplace: false,
      isReplaceAll: false,
      copiedItem: item1,
      srcSystemName: 'System1',
      destSystemName: 'System2',
      category: 'Ladder Cable Tray',
      isDuplicate: false,
      destCategory: 'destCategory',
      isDestCustomContent: 'false',
    };
    component.duplicateItemList = [mockItem1, mockItem2];
    const spy = jest.spyOn(component.copyPasteService, 'setDuplicateItemsList');
    jest.spyOn(facade, 'executePasteItemsAction');

    // Act
    component.executePasteLogic();

    // Assert
    expect(component.duplicateItemList).toBeNull();
    expect(component.duplicateListIndex).toBe(0);
    expect(component.replaceAll).toBe(false);
    expect(spy).toHaveBeenCalledWith([mockItem1]);
  });

  it('should set showDialog to false, update isCancel property, and call remove item method on onCancelClick call', () => {
    // Arrange
    component.replaceAll = true;
    const removeItemSpy = jest.spyOn(component, 'onCancelClick');
    component.showDialog = true;
    const viewChild = { removeItem: jest.fn() } as any;
    component.child = viewChild;
    component.itemName = 'Test Name';
    component.duplicateItemList = [
      {
        isReplace: false,
        copiedItem: item1,
        isReplaceAll: false,
        isCancel: false,
        srcSystemName: '',
        destSystemName: '',
        category: '',
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    const indexToUpdate = 0;

    // Act
    component.onCancelClick();

    // Assert
    expect(component.showDialog).toBe(false);
    expect(component.duplicateItemList[indexToUpdate].isCancel).toBe(true);
    expect(removeItemSpy).toHaveBeenCalled();
    expect(component.replaceAll).toBeFalsy();
  });

  it('should set replaceAll to true on onReplaceAll call', () => {
    // Arrange
    const event = { detail: true };
    component.replaceAll = false;

    // Act
    component.onReplaceAll(event);

    // Assert
    expect(component.replaceAll).toBe(true);
  });

  it('should call updateItemsOnReplaceAllCheck method when replaceAll is true', () => {
    // Arrange
    component.duplicateItemList = [
      {
        isReplace: true,
        isReplaceAll: true,
        isCancel: false,
        srcSystemName: 'srcSelectedSystem',
        destSystemName: 'destSelectedSystem',
        category: 'category',
        copiedItem: item1,
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    component.replaceAll = true;
    const updateItemsOnReplaceAllCheckSpy = jest.spyOn(component, 'updateItemsOnReplaceAllCheck');
    jest.spyOn(facade, 'executePasteItemsAction');

    // Act
    component.onReplaceClick();

    // Assert
    expect(updateItemsOnReplaceAllCheckSpy).toHaveBeenCalled();
  });

  it('should call updateItemsOnReplaceClick method when replaceAll is false', () => {
    // Arrange
    component.replaceAll = false;
    component.itemName = 'Test Name';
    component.duplicateItemList = [
      {
        isReplace: true,
        isReplaceAll: true,
        isCancel: false,
        srcSystemName: 'srcSelectedSystem',
        destSystemName: 'destSelectedSystem',
        category: 'category',
        copiedItem: item1,
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    const updateItemsOnReplaceClickSpy = jest.spyOn(component, 'updateItemsOnReplaceClick');
    jest.spyOn(component, 'onShowDuplicateError');
    component.duplicateItemList = [
      {
        copiedItem: item1,
        isReplace: true,
        isReplaceAll: false,
        isCancel: false,
        srcSystemName: 'srcSelectedSystem',
        destSystemName: 'destSelectedSystem',
        category: 'someCategory',
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];

    jest.spyOn(facade, 'updateLocalStorage');
    jest.spyOn(component.duplicateItemList, 'filter');
    jest.spyOn(component, 'getAlertInfo');

    // Act
    component.onReplaceClick();

    // Assert
    expect(updateItemsOnReplaceClickSpy).toHaveBeenCalled();
  });

  it('should update items on replace click', () => {
    // Arrange
    component.showDialog = true;
    component.itemName = 'Test Name';
    component.duplicateItemList = [
      {
        isReplace: false,
        copiedItem: item1,
        isReplaceAll: false,
        isCancel: false,
        srcSystemName: '',
        destSystemName: '',
        category: '',
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    component.duplicateItemList = [
      {
        copiedItem: item1,
        isReplace: true,
        isReplaceAll: false,
        isCancel: false,
        srcSystemName: 'srcSelectedSystem',
        destSystemName: 'destSelectedSystem',
        category: 'someCategory',
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    const indexToUpdate = 0;
    jest.spyOn(component.duplicateItemList, 'filter');
    const onShowDuplicateErrorSpy = jest.spyOn(component, 'onShowDuplicateError');

    // Act
    component.updateItemsOnReplaceClick();

    // Assert
    expect(component.showDialog).toBe(true);
    expect(component.duplicateItemList[indexToUpdate].isReplace).toBe(true);
    expect(onShowDuplicateErrorSpy).toHaveBeenCalledWith(component.duplicateItemList);
  });

  it('should update items on replaceAll check', () => {
    // Arrange
    component.showDialog = true;
    component.duplicateItemList = [
      {
        isReplace: false,
        copiedItem: item1,
        isReplaceAll: false,
        isCancel: false,
        srcSystemName: '',
        destSystemName: '',
        category: '',
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
      {
        isReplace: false,
        copiedItem: item1,
        isReplaceAll: false,
        isCancel: false,
        srcSystemName: '',
        destSystemName: '',
        category: '',
        isDuplicate: false,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    const executePasteLogicSpy = jest.spyOn(component, 'executePasteLogic');
    jest.spyOn(facade, 'executePasteItemsAction');

    // Act
    component.updateItemsOnReplaceAllCheck();

    // Assert
    expect(component.showDialog).toBe(false);
    expect(component.duplicateItemList).toBe(null);
    expect(executePasteLogicSpy).toHaveBeenCalled();
  });
});
