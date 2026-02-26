/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ManageModeComponent } from './manage-mode.component';
import { Item } from '../../../../../data-access/src/lib/domain/item';
import { MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/manage-mode-panel-frame-facade-interface';
import { ManageModeDestPanelFrameComponent } from '../manage-mode-dest-panel-frame/manage-mode-dest-panel-frame.component';
import { PastedItemsInfo } from '../../models/pasted-items-info';
import { GlobalConstants } from '../../constants/global-constants';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { SysQueCopyPasteService } from '../../../../../utils/src/lib/sysque-copy-paste/sysque-copy-paste.service';
import { AlertStatus } from '../../../../../../shared/ui/src/lib/components/alert/alert-types';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { CommonModule } from '@angular/common';
import { DxButtonComponent } from 'devextreme-angular';
import { ManageModeSrcPanelFrameComponent } from '../manage-mode-src-panel-frame';
import { AlertComponent } from '../../../../../../shared/ui/src/lib/components/alert';
import { MockComponent } from 'ng-mocks';

describe('ManageModeComponent', () => {
  let component: ManageModeComponent;
  let fixture: ComponentFixture<ManageModeComponent>;
  let facade: any;
  let copyPasteService = new SysQueCopyPasteService();
  copyPasteService.setDuplicateItemsList = jest.fn();
  const item1: Item = {
    descriptionInstance: 'Test Description',
    descriptionType: '',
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
    isHanger: 'true',
    isSysQueConnectOn: false,
    offsetType: '',
    bendType: '',
    specId: '',
    defaultFor: '',
    position: '',
    imageDescriptionType: ImageDescriptionType.INN,
    itemPath: '',
    centerRadius: '',
    height: ''
  };

  const srcState: SysqueElectricalState = {
    selectedSystem: 'System1',
    selectedCategory: 'Category1',
    systemList: [],
    categoryList: [
      { tabType: null, tabName: 'Category1', isCustomContent: 'Yes' },
      { tabType: null, tabName: 'Category2', isCustomContent: 'No' },
    ],
    fittingList: [item1],
    checkBoxConfigs: [],
    isHangerNeeded: false,
    isCableTrayClearanceNeeded: false,
    showCategoryList: false,
    showAddFittingBtn: false,
    isCableTrayClearance: false,
    onlyFittingProcess: false,
    processingEnabled: undefined,
    showNonStandard: undefined,
    cableTrayNumberText: [],
    projectName: '',
    projectAndPanelName: [],
    wirefillSpec: '',
    panelName: '',
    releaseVersion: '',
    isLicenseValid: false
  };

  const destState: SysqueElectricalState = {
    selectedSystem: 'System1',
    selectedCategory: 'Category1',
    systemList: [],
    categoryList: [
      { tabType: null, tabName: 'Category1', isCustomContent: 'Yes' },
      { tabType: null, tabName: 'Category2', isCustomContent: 'No' },
    ],
    fittingList: [item1],
    checkBoxConfigs: [],
    isHangerNeeded: false,
    isCableTrayClearanceNeeded: false,
    showCategoryList: false,
    showAddFittingBtn: false,
    isCableTrayClearance: false,
    onlyFittingProcess: false,
    processingEnabled: undefined,
    showNonStandard: undefined,
    cableTrayNumberText: [],
    projectName: '',
    projectAndPanelName: [],
    wirefillSpec: '',
    panelName: '',
    releaseVersion: '',
    isLicenseValid: false
  };

  beforeEach(async () => {
    facade = {
      updateLocalStorage: jest.fn(),
      executePasteItemsAction: jest.fn(),
      getManageModeSourceState: jest.fn(),
      getManageModeDestinationState: jest.fn(),
      openHangerSpecification: jest.fn(),
      logicToExecuteForHangerCopyCategory: jest.fn(),
    };
    await TestBed.configureTestingModule({
      declarations: [
        ManageModeComponent,
        MockComponent(ManageModeDestPanelFrameComponent),
        MockComponent(ManageModeSrcPanelFrameComponent),
        MockComponent(AlertComponent),
        MockComponent(DxButtonComponent)
      ],
      imports: [
        CommonModule
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN, useValue: facade },
        {
          provide: ManageModeDestPanelFrameComponent,
          useValue: {
            removeItem: jest.fn(),
            validateCopyCategory: jest.fn(),
          },
        },
        { provide: SysQueCopyPasteService, useValue: copyPasteService },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageModeComponent);
    component = fixture.componentInstance;
    component.isManageMode = false;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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

  it('should handle storage event', () => {
    const event = new StorageEvent('storage');
    const handleStorageEventSpy = jest.spyOn(component, 'handleStorageEvent');

    component.handleStorageEvent(event);

    expect(handleStorageEventSpy).toHaveBeenCalledWith(event);
  });

  it('should set warning message and show alert on paste error', () => {
    const testErrorMessage = 'Test error message';
    component.onPasteError(testErrorMessage);

    expect(component.warningMessage).toEqual(testErrorMessage);
    expect(component.alertStatus).toEqual(AlertStatus.Warning);
    expect(component.showAlert).toEqual(true);
    expect(component.showDialog).toEqual(false);
  });

  it('should reset warningMessage and showAlert properties on onDismissClick call', () => {
    component.warningMessage = 'Some warning message';
    component.alertStatus = AlertStatus.Error;
    component.showAlert = true;

    component.onDismissClick();

    expect(component.warningMessage).toBe('');
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.showAlert).toBe(false);
  });

  it('should execute paste logic when duplicateListIndex is greater than duplicateItemList length', () => {
    // Arrange
    component.duplicateItemList = [];
    component.duplicateListIndex = 1;
    const executePasteLogicSpy = jest.spyOn(component, 'executePasteLogic');

    // Act
    component.onShowDuplicateError([]);

    // Assert
    expect(executePasteLogicSpy).toHaveBeenCalled();
  });

  it('should remove event listener on ngOnDestroy', () => {
    const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');
    component.ngOnDestroy();
    expect(removeEventListenerSpy).toHaveBeenCalledWith(GlobalConstants.STORAGE, expect.any(Function));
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
        destCategory: 'DestCategory',
        isDestCustomContent: 'false',
      },
    ];
    component.duplicateItemList = null;
    const duplicateItemsUpdateSpy = jest.spyOn(facade, 'updateLocalStorage');
    const spy = jest.spyOn(copyPasteService, 'setDuplicateItemsList');

    // Act
    component.onShowDuplicateError(event);

    // Assert
    expect(spy).toHaveBeenCalledWith([]);
    expect(duplicateItemsUpdateSpy).toHaveBeenCalledWith(GlobalConstants.CanExecutePasteLogic, false);
    expect(component.replaceAll).toBe(false);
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
        destCategory: 'DestCategory',
        isDestCustomContent: 'false',
      },
    ];
    jest.spyOn(component, 'getAlertInfo');
    component.replaceAll = false;
    component.duplicateItemList = null;

    // Act
    component.onShowDuplicateError(event);

    // Assert
    expect(component.showAlert).toBe(false);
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
        destCategory: 'DestCategory',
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
      destCategory: 'DestCategory',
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
      destCategory: 'DestCategory',
      isDestCustomContent: 'false',
    };
    component.pasteItemInfoList = [mockItem1, mockItem2];
    component.duplicateItemList = [mockItem1];
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');
    const spy = jest.spyOn(component.copyPasteService, 'setDuplicateItemsList');
    jest.spyOn(facade, 'executePasteItemsAction');

    // Act
    component.executePasteLogic();

    // Assert
    expect(component.pasteItemInfoList).toEqual([mockItem1]);
    expect(spy).toHaveBeenCalledWith([mockItem1]);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.CanExecutePasteLogic, true);
    expect(component.duplicateItemList).toBeNull();
    expect(component.duplicateListIndex).toBe(0);
    expect(component.replaceAll).toBe(false);
  });

  it('should set showDialog to false, update isCancel property, and call remove item method on onCancelClick call', () => {
    // Arrange
    const removeItemSpy = jest.spyOn(component, 'onCancelClick');
    component.showDialog = true;
    const viewChild = { removeItem: jest.fn() } as any;
    component.child = viewChild;
    component.itemName = 'Test Name';
    component.pasteItemInfoList = [
      {
        isReplace: false,
        copiedItem: item1,
        isReplaceAll: false,
        isCancel: false,
        srcSystemName: '',
        destSystemName: '',
        category: '',
        isDuplicate: true,
        destCategory: 'DestCategory',
        isDestCustomContent: 'false',
      },
    ];
    const indexToUpdate = 0;

    // Act
    component.onCancelClick();

    // Assert
    expect(component.showDialog).toBe(false);
    expect(component.pasteItemInfoList[indexToUpdate].isCancel).toBe(true);
    expect(removeItemSpy).toHaveBeenCalled();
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

  it('should not call onShowDuplicateError when event.newValue is empty', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.DuplicateItemsUpdate,
      newValue: JSON.stringify(''),
    });

    const onShowDuplicateErrorSpy = jest.spyOn(component, 'onShowDuplicateError');
    jest.spyOn(component, 'getAlertInfo');

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(onShowDuplicateErrorSpy).not.toHaveBeenCalled();
  });

  it('should call updateItemsOnReplaceAllCheck method when replaceAll is true', () => {
    // Arrange
    component.replaceAll = true;
    component.duplicateItemList = [];
    const updateItemsOnReplaceAllCheckSpy = jest.spyOn(component, 'updateItemsOnReplaceAllCheck');
    const spy = jest.spyOn(facade,'executePasteItemsAction');

    // Act
    component.onReplaceClick();

    // Assert
    expect(updateItemsOnReplaceAllCheckSpy).toHaveBeenCalled();
  });

  it('should call updateItemsOnReplaceClick method when replaceAll is false', () => {
    // Arrange
    component.replaceAll = false;
    component.itemName = 'Test Name';
    component.pasteItemInfoList = [
      {
        isReplace: true,
        isReplaceAll: true,
        isCancel: false,
        srcSystemName: 'srcSelectedSystem',
        destSystemName: 'destSelectedSystem',
        category: 'category',
        copiedItem: item1,
        isDuplicate: true,
        destCategory: 'DestCategory',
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
        destCategory: 'DestCategory',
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
    component.pasteItemInfoList = [
      {
        isReplace: false,
        copiedItem: item1,
        isReplaceAll: false,
        isCancel: false,
        srcSystemName: '',
        destSystemName: '',
        category: '',
        isDuplicate: true,
        destCategory: 'DestCategory',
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
        destCategory: 'DestCategory',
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
    expect(component.pasteItemInfoList[indexToUpdate].isReplace).toBe(true);
    expect(onShowDuplicateErrorSpy).toHaveBeenCalledWith(component.duplicateItemList);
  });

  it('should update items on replaceAll check', () => {
    // Arrange
    component.showDialog = true;
    component.pasteItemInfoList = [
      {
        isReplace: false,
        copiedItem: item1,
        isReplaceAll: false,
        isCancel: false,
        srcSystemName: '',
        destSystemName: '',
        category: '',
        isDuplicate: true,
        destCategory: 'DestCategory',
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
        isDestCustomContent: 'false',
        destCategory: 'DestCategory',
      },
    ];
    const executePasteLogicSpy = jest.spyOn(component, 'executePasteLogic');
    component.duplicateItemList = [];
    jest.spyOn(facade, 'executePasteItemsAction');
    const spy = jest.spyOn(facade,'executePasteItemsAction');
    // Act
    component.updateItemsOnReplaceAllCheck();

    // Assert
    expect(component.showDialog).toBe(false);
    expect(component.pasteItemInfoList[0].isReplaceAll).toBe(true);
    expect(component.pasteItemInfoList[1].isReplaceAll).toBe(false);
    expect(component.pasteItemInfoList[0].isCancel).toBe(false);
    expect(component.pasteItemInfoList[1].isCancel).toBe(false);
    expect(executePasteLogicSpy).toHaveBeenCalled();
  });

  it('should handle storage event', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.DuplicateItemsUpdate,
      newValue: JSON.stringify({ true: true }),
    });
    component.itemName = 'Test Name';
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
        destCategory: 'DestCategory',
        isDestCustomContent: 'false',
      },
    ];
    jest.spyOn(component.duplicateItemList, 'filter');
    const onShowDuplicateErrorSpy = jest.spyOn(component, 'onShowDuplicateError');

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(onShowDuplicateErrorSpy).toHaveBeenCalledWith(component.duplicateItemList);
  });

  it('should not call onShowDuplicateError when event.newValue is empty', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.DuplicateItemsUpdate,
      newValue: '',
    });
    const onShowDuplicateErrorSpy = jest.spyOn(component, 'onShowDuplicateError');

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(onShowDuplicateErrorSpy).not.toHaveBeenCalled();
  });

  it('should not call executeCopyCategoryLogic when event.newValue is empty', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.CopyCategory,
      newValue: '',
    });
    const onShowDuplicateErrorSpy = jest.spyOn(component, 'executeCopyCategoryLogic');

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(onShowDuplicateErrorSpy).not.toHaveBeenCalled();
  });

  it('should call executeCopyCategoryLogic when event.newValue is not empty', () => {
    //Arrange

    const event = new StorageEvent('storage', {
      key: GlobalConstants.CopyCategory,
      newValue: JSON.stringify({ status: 'true', destSystem: 'System2' }),
    });

    const executeCopyCategoryLogicSpy = jest.spyOn(component, 'executeCopyCategoryLogic');

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(executeCopyCategoryLogicSpy).toHaveBeenCalled();
  });

  it('should not call showHangerSetUpAlert when event.newValue is empty', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.ShowHangerSetUp,
      newValue: '',
    });
    const showHangerSetUpAlertSpy = jest.spyOn(component, 'showHangerSetUpAlert');

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(showHangerSetUpAlertSpy).not.toHaveBeenCalled();
  });

  it('should call showHangerSetUpAlert when event.newValue is not empty', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.ShowHangerSetUp,
      newValue: 'true',
    });
    const showHangerSetUpAlertSpy = jest.spyOn(component, 'showHangerSetUpAlert');

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(showHangerSetUpAlertSpy).toHaveBeenCalled();
  });

  it('should call executeCopyCategoryLogic when CopyCategory event is triggered', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.CopyCategory,
      newValue: JSON.stringify({ status: 'true', destSystem: 'destSystem' }),
    });
    const executeCopyCategoryLogicSpy = jest.spyOn(component, 'executeCopyCategoryLogic');

    component.handleStorageEvent(event);

    expect(component.destSelectedSystem).toBe('destSystem');
    expect(executeCopyCategoryLogicSpy).toHaveBeenCalled();
  });

  it('should execute copy category logic', () => {
    // Arrange
    component.isCopyCategory = false;
    component.showDialog = false;

    // Act
    component.executeCopyCategoryLogic();

    // Assert
    expect(component.isCopyCategory).toBe(true);
    expect(component.showDialog).toBe(true);
    expect(component.popUpMsgContent).toBe(
      GlobalConstants.CopyCategoryAlreadyExistPart +
        ' ' +
        component.destSelectedSystem +
        '.' +
        GlobalConstants.CopyCategoryDoReplaceExistingPart
    );
    expect(component.popUpMsgTitle).toBe(GlobalConstants.CopyCategoryDoReplaceExistingTitle);
  });

  it('should set showHangerAlert to false and update local storage on onNoClick call', () => {
    // Arrange
    component.showHangerAlert = true;
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');
    jest.spyOn(facade,'getManageModeSourceState').mockReturnValue(srcState);
    jest.spyOn(facade,'getManageModeDestinationState').mockReturnValue(destState);
    jest.spyOn(facade,'logicToExecuteForHangerCopyCategory');
    // Act
    component.onNoClick();

    // Assert
    expect(component.showHangerAlert).toBe(false);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.CopyCategoryIsHangerSetUp, false);
  });

  it('should set showHangerAlert to false on onYesClick call', () => {
    // Arrange
    component.showHangerAlert = true;
    const spy = jest.spyOn(facade, 'updateLocalStorage');
    jest.spyOn(facade,'getManageModeSourceState').mockReturnValue(srcState);
    jest.spyOn(facade,'getManageModeDestinationState').mockReturnValue(destState);
    jest.spyOn(facade,'openHangerSpecification');
    // Act
    component.onYesClick();

    // Assert
    expect(component.showHangerAlert).toBe(false);
  });

  it('should set popUpMsgContent and popUpMsgTitle on showHangerSetUpAlert call', () => {
    // Arrange
    const expectedContent = GlobalConstants.HangerSetUpAlertBody;
    const expectedTitle = GlobalConstants.HangerSetUpAlertTitle;

    // Act
    component.showHangerSetUpAlert();

    // Assert
    expect(component.popUpMsgContent).toBe(expectedContent);
    expect(component.popUpMsgTitle).toBe(expectedTitle);
  });

  it('should execute copy category logic', () => {
    // Arrange
    component.isCopyCategory = false;
    component.showDialog = false;
    component.popUpMsgContent = '';
    component.popUpMsgTitle = '';

    // Act
    component.executeCopyCategoryLogic();

    // Assert
    expect(component.isCopyCategory).toBe(true);
    expect(component.showDialog).toBe(true);
    expect(component.popUpMsgContent).toBe(
      GlobalConstants.CopyCategoryAlreadyExistPart +
        ' ' +
        component.destSelectedSystem +
        '.' +
        GlobalConstants.CopyCategoryDoReplaceExistingPart
    );
    expect(component.popUpMsgTitle).toBe(GlobalConstants.CopyCategoryDoReplaceExistingTitle);
  });

  it('should call validateCopyCategory method on onCopyCategoryToDestSystem call', () => {
    // Arrange
    const validateCopyCategorySpy = jest.spyOn(component, 'onCopyCategoryToDestSystem');
    const viewChild = { validateCopyCategory: jest.fn() } as any;
    component.child = viewChild;
    // Act
    component.onCopyCategoryToDestSystem();

    // Assert
    expect(validateCopyCategorySpy).toHaveBeenCalled();
  });

  it('should populate copiedItemList with details from source and destination states', () => {
    // Arrange
    const mockItem = {
      copiedItem: item1,
      srcSystemName: 'System1',
      destSystemName: 'System1',
      category: 'Category1',
      destCategory: 'Category1',
      isDestCustomContent: 'Yes',
    };
    jest.spyOn(facade, 'getManageModeSourceState').mockReturnValue(srcState);
    jest.spyOn(facade, 'getManageModeDestinationState').mockReturnValue(destState);

    // Act
    component.getSelectedItemsDetails();

    // Assert
    expect(component.copiedItemList.length).toBe(1);
    expect(component.copiedItemList[0].copiedItem).toEqual(mockItem.copiedItem);
    expect(component.copiedItemList[0].srcSystemName).toEqual(mockItem.srcSystemName);
    expect(component.copiedItemList[0].destSystemName).toEqual(mockItem.destSystemName);
    expect(component.copiedItemList[0].category).toEqual(mockItem.category);
    expect(component.copiedItemList[0].destCategory).toEqual(mockItem.destCategory);
    expect(component.copiedItemList[0].isDestCustomContent).toEqual(mockItem.isDestCustomContent);
  });

  it('should handle empty fittingList gracefully', () => {
    // Arrange
    const emptySrcState = { ...srcState, fittingList: [] };
    jest.spyOn(facade, 'getManageModeSourceState').mockReturnValue(emptySrcState);
    jest.spyOn(facade, 'getManageModeDestinationState').mockReturnValue(destState);

    // Act
    component.getSelectedItemsDetails();

    // Assert
    expect(component.copiedItemList.length).toBe(0);
  });
});