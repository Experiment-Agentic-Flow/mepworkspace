/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { initialState } from '../../+state/tool-belt.reducer';
import { CopyPasteFittingStatusInfo } from '../../models/copy-paste-fitting-info';
import { CUSTOM_ELEMENTS_SCHEMA, QueryList } from '@angular/core';
import { ManageModeComponent } from './manage-mode.component';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { Item } from '../../../../../data-access/src/lib/domain/item';
import {
  IManageModePanelFrameFacade,
  MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN,
} from '../../../../../data-access/src/lib/domain/facades-models/manage-mode-panel-frame-facade-interface';
import { ManageModeDestPanelFrameComponent } from '../manage-mode-dest-panel-frame/manage-mode-dest-panel-frame.component';
import { By } from '@angular/platform-browser';
describe('ManageModeComponent', () => {
  let component: ManageModeComponent;
  let fixture: ComponentFixture<ManageModeComponent>;
  let facade: any;
  const fittingItem1: Item = {
    description: 'Test Description',
    angle: '45',
    connectors: '2',
    displayPosition: 'Test Position',
    manufacturer: 'Test Manufacturer',
    sizeRange: 'Test Size Range',
    serviceColor: 'Test Service Color',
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
    distFromCouplings: '',
    distFromBeam: '',
    diameter: '',
    depth: '',
    width: '',
    errorRodLength: '',
    errorHangerColor: '',
    rodDiameter: '',
    noOverride: false,
    tooltipVisible: true,
    itemType: '',
    isEditViewSettings: false,
    isHanger: '',
    isSysQueConnectOn: false,
    offSetType: '',
    bendType: '',
    specId: '',
    defaultFor: '',
    position: ''
  };
  beforeEach(async () => {
    facade = {
      updateLocalStorage: jest.fn(),
    };
    await TestBed.configureTestingModule({
      declarations: [ManageModeComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [{ provide: MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN, useValue: facade },
      {provide: ManageModeDestPanelFrameComponent, useValue: {
        onReplaceStatus: jest.fn(),
        removefittings: jest.fn(),
        onreplacestatus: jest.fn(),
      }}],
      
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
  it('should set warningMessage, alertType, showAlert, and showDialog properties on onPasteError call', () => {
    const event = 'Error message';
    component.onPasteError(event);
    expect(component.warningMessage).toBe(event);
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.showAlert).toBe(true);
    expect(component.showDialog).toBe(false);
  });

  it('should reset warningMessage, alertType, and showAlert properties on onDismissClick call', () => {
    component.warningMessage = 'Some warning message';
    component.alertType = AlertType.Error;
    component.showAlert = true;
  
    component.onDismissClick();
  
    expect(component.warningMessage).toBe('');
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.showAlert).toBe(false);
  });

  it('should update local storage and reset duplicateItemList and duplicateListIndex when duplicateListIndex is greater than duplicateItemList length', () => {
    // Arrange
    const event: CopyPasteFittingStatusInfo[] = [];
    
    component.duplicateItemList = [{fittingName: 'fittingName', item: fittingItem1, isReplace: true, isReplaceAll: true, isCancel: false, srcSelectedSystem: 'srcSelectedSystem', destSelectedSystem: 'destSelectedSystem'}];
    component.duplicateListIndex = 1;
  
    // Act
    component.onShowDuplicateError(event);
    const duplicateFittingUpdateSpy= jest.spyOn(facade, 'updateLocalStorage');
    // Assert
    expect(duplicateFittingUpdateSpy).toHaveBeenCalledWith('replaceFittingUpdate', component.pasteFitting);
    expect(component.duplicateItemList).toBeNull();
    expect(component.duplicateListIndex).toBe(0);
  });
  
  it('should update local storage, set duplicateItemList, pasteFitting, and replaceAll when duplicateItemList is null', () => {
    // Arrange
    const event = [{fittingName: 'fittingName', item: fittingItem1, isReplace: true, isReplaceAll: true, isCancel: false, srcSelectedSystem: 'srcSelectedSystem', destSelectedSystem: 'destSelectedSystem'}];
   
    const duplicateFittingUpdateSpy= jest.spyOn(facade, 'updateLocalStorage');
    jest.spyOn(component, 'getAlertInfo');
    // Act
    
    component.onShowDuplicateError(event);
  
    // Assert
    expect(duplicateFittingUpdateSpy).toHaveBeenCalledWith('replaceFittingUpdate', []);
    expect(component.duplicateItemList).toBe(event);
    expect(component.pasteFitting).toBe(event);
    expect(component.replaceAll).toBe(false);
  });
  
  it('should set showAlert to false and call getAlertInfo when replaceAll is false', () => {
    // Arrange
    const event = [{fittingName: 'fittingName', item: fittingItem1, isReplace: true, isReplaceAll: true, isCancel: false, srcSelectedSystem: 'srcSelectedSystem', destSelectedSystem: 'destSelectedSystem'}];
    jest.spyOn(component, 'getAlertInfo');
    component.replaceAll = false;
  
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
        fittingName: 'fittingName1',
        item: fittingItem1,
        isReplace: true,
        isReplaceAll: true,
        isCancel: false,
        srcSelectedSystem: 'srcSelectedSystem1',
        destSelectedSystem: 'destSelectedSystem1'
      },
     
    ];
    component.duplicateListIndex = 0;
  
    // Act
    component.getAlertInfo();
  
    // Assert
    expect(component.fiitngName).toBe('fittingName1');
    expect(component.currentItem).toBe(fittingItem1);
    expect(component.srcSelectedSystem).toBe('srcSelectedSystem1');
    expect(component.destSelectedSystem).toBe('destSelectedSystem1');
    expect(component.showDialog).toBe(true);
    expect(component.duplicateListIndex).toBe(1);
  });

  it('should call replaceAllCheck method when replaceAll is true', () => {
    // Arrange
    component.replaceAll = true;
    component.fiitngName = 'fittingName1';
    component.pasteFitting = [
      {
        fittingName: 'fittingName1', isReplace: false,
        item: undefined,
        isReplaceAll: false,
        isCancel: false,
        srcSelectedSystem: '',
        destSelectedSystem: ''
      },
      {
        fittingName: 'fittingName2', isReplace: false,
        item: undefined,
        isReplaceAll: false,
        isCancel: false,
        srcSelectedSystem: '',
        destSelectedSystem: ''
      },
    ];
    const replaceAllCheckSpy = jest.spyOn(component, 'replaceAllCheck');
    component.child = fixture.componentInstance.child;
    component.child.onReplaceAllStatus = jest.fn();
    // Act
    component.onReplaceClick();
    
    // Assert
    expect(replaceAllCheckSpy).toHaveBeenCalled();
  });
  
  it('should call replaceCheck method when replaceAll is false', () => {
    // Arrange
    component.replaceAll = false;
    component.fiitngName = 'fittingName1';
    component.pasteFitting = [
      {
        fittingName: 'fittingName1', isReplace: false,
        item: undefined,
        isReplaceAll: false,
        isCancel: false,
        srcSelectedSystem: '',
        destSelectedSystem: ''
      },
      {
        fittingName: 'fittingName2', isReplace: false,
        item: undefined,
        isReplaceAll: false,
        isCancel: false,
        srcSelectedSystem: '',
        destSelectedSystem: ''
      },
    ];
    const replaceCheckSpy = jest.spyOn(component, 'replaceCheck');
    component.child = fixture.componentInstance.child;
    component.child.onReplaceStatus = jest.fn();
    
    // Act
    component.onReplaceClick();
    
    // Assert
    expect(replaceCheckSpy).toHaveBeenCalled();
  });

  it('should update isReplace property and call child.onReplaceStatus', () => {
    // Arrange
    const replaceCheckSpy = jest.spyOn(component, 'replaceCheck');
    
    component.child = fixture.componentInstance.child;
    component.child.onReplaceStatus = jest.fn();
    component.showDialog = true;
    component.fiitngName = 'fittingName1';
    component.pasteFitting = [
      {
        fittingName: 'fittingName1', isReplace: false,
        item: undefined,
        isReplaceAll: false,
        isCancel: false,
        srcSelectedSystem: '',
        destSelectedSystem: ''
      },
      {
        fittingName: 'fittingName2', isReplace: false,
        item: undefined,
        isReplaceAll: false,
        isCancel: false,
        srcSelectedSystem: '',
        destSelectedSystem: ''
      },
    ];
   
  
    // Act
    component.replaceCheck();
  
    // Assert
    expect(component.showDialog).toBe(false);
    expect(component.pasteFitting[0].isReplace).toBe(true);
    expect(replaceCheckSpy).toHaveBeenCalled();
  });

  it('should set showDialog to false, update isCancel property, and call removeFitting method on onCancelClick call', () => {
    // Arrange
    const removeFittingSpy = jest.spyOn(component, 'onCancelClick');
    component.showDialog = true;
    component.child = fixture.componentInstance.child;
    component.child.removeFitting = jest.fn();
    component.fiitngName = 'fittingName1';
    component.pasteFitting = [
      {
        fittingName: 'fittingName1',
        isReplace: false,
        item: undefined,
        isReplaceAll: false,
        isCancel: false,
        srcSelectedSystem: '',
        destSelectedSystem: ''
      },
      {
        fittingName: 'fittingName2',
        isReplace: false,
        item: undefined,
        isReplaceAll: false,
        isCancel: false,
        srcSelectedSystem: '',
        destSelectedSystem: ''
      },
    ];
    const indexToUpdate = 0;
    
  
    // Act
    component.onCancelClick();
  
    // Assert
    expect(component.showDialog).toBe(false);
    expect(component.pasteFitting[indexToUpdate].isCancel).toBe(true);
    expect(removeFittingSpy).toHaveBeenCalled();
  });

  it('should set replaceAll to true on onReplaceAll call', () => {
    // Arrange
    component.replaceAll = false;
  
    // Act
    component.onReplaceAll(null);
  
    // Assert
    expect(component.replaceAll).toBe(true);
  });

  it('should set replaceAll to true, showDialog to false, update localStorage, and call onReplaceAllStatus', () => {
    // Arrange

    const removeFittingSpy = jest.spyOn(component, 'replaceAllCheck');
    component.showDialog = true;
    component.child = fixture.componentInstance.child;
    component.child.onReplaceAllStatus = jest.fn();
    component.pasteFitting = [
      {
        fittingName: 'fittingName1',
        isReplace: false,
        item: undefined,
        isReplaceAll: false,
        isCancel: false,
        srcSelectedSystem: '',
        destSelectedSystem: ''
      },
      {
        fittingName: 'fittingName2',
        isReplace: false,
        item: undefined,
        isReplaceAll: false,
        isCancel: false,
        srcSelectedSystem: '',
        destSelectedSystem: ''
      },
    ];
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');
   
  
    // Act
    component.replaceAllCheck();
  
    // Assert
    expect(component.replaceAll).toBe(true);
    expect(component.showDialog).toBe(false);
    expect(component.pasteFitting.every(x => x.isReplaceAll)).toBe(true);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith('replaceFittingUpdate', component.pasteFitting);
    expect(component.child.onReplaceAllStatus).toHaveBeenCalled();
  });

  it('should handle storage event', () => {
    // Arrange
    component.duplicateItemList = [{fittingName: 'fittingName', item: fittingItem1, isReplace: true, isReplaceAll: true, isCancel: false, srcSelectedSystem: 'srcSelectedSystem', destSelectedSystem: 'destSelectedSystem'}]
    const event = new StorageEvent('storage', {
      key: 'duplicateFittingUpdate',
      newValue: JSON.stringify(true)
    });
  
    const onShowDuplicateErrorSpy = jest.spyOn(component, 'onShowDuplicateError');
  
    // Act
    component.handleStorageEvent(event);
  
    // Assert
    expect(onShowDuplicateErrorSpy).toHaveBeenCalledWith(component.duplicateItemList);
  });
  
  it('should not call onShowDuplicateError when event.newValue is empty', () => {
    // Arrange
   const event = new StorageEvent('storage', {
      key: 'duplicateFittingUpdate',
      newValue: JSON.stringify('')
    });
     
  
    const onShowDuplicateErrorSpy = jest.spyOn(component, 'onShowDuplicateError');
     jest.spyOn(component, 'getAlertInfo');
  
    // Act
    component.handleStorageEvent(event);
  
    // Assert
    expect(onShowDuplicateErrorSpy).not.toHaveBeenCalled();
  });
  
  it('should set replaceAll to false when response is falsy', () => {
    // Arrange
    component.duplicateItemList = [{fittingName: 'fittingName', item: fittingItem1, isReplace: true, isReplaceAll: true, isCancel: false, srcSelectedSystem: 'srcSelectedSystem', destSelectedSystem: 'destSelectedSystem'}]
   
    const event = new StorageEvent('storage', {
      key: 'duplicateFittingUpdate',
      newValue: JSON.stringify({false: false})
      
    });
    jest.spyOn(component, 'getAlertInfo');
  
    // Act
    component.handleStorageEvent(event);
  
    // Assert
    expect(component.replaceAll).toBe(false);
  });
  
  it('should call onShowDuplicateError when response is truthy', () => {
    // Arrange
    component.duplicateItemList = [{fittingName: 'fittingName', item: fittingItem1, isReplace: true, isReplaceAll: true, isCancel: false, srcSelectedSystem: 'srcSelectedSystem', destSelectedSystem: 'destSelectedSystem'}]
   
    const event = new StorageEvent('storage', {
      key: 'duplicateFittingUpdate',
      newValue: JSON.stringify({true: true})
    });
    jest.spyOn(component, 'getAlertInfo');
    const onShowDuplicateErrorSpy = jest.spyOn(component, 'onShowDuplicateError');
  
    // Act
    component.handleStorageEvent(event);
  
    // Assert
    expect(onShowDuplicateErrorSpy).toHaveBeenCalledWith(component.duplicateItemList);
  });
});
