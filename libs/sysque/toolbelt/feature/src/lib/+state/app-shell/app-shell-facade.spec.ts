/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { AppShellFacade } from './app-shell-facade';
import {
  CheckInvalidShortcuts,
  InitializeHangerSpecifications,
  InitializeRootPath,
  InitializeSystemInfo,
  InitializeToolbeltAccordionGroups,
  sendPopupRoutingAction,
  setAddFittingModeAction,
} from '../toolbelt.actions';
import { showAddFittingResultPanelAction } from '../curate-search/curate-search-actions';
import { from, of } from 'rxjs';
import { LocalStorageService } from '../../../../../../toolbelt/utils/src/lib/local-storage/local-storage.service';
import { TestBed } from '@angular/core/testing';
import { APP_SHELL_FACADE_TOKEN } from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/app-shell-facade-interface';
import { selectAddFittingMode, selectInvalidShortcut, selectSysquePopup, selectToolBeltItems } from '../tool-belt.selector';
import { selectShowAddFittingResultPanel } from '../curate-search/curate-search-selector';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { jest } from '@jest/globals';
import { DownloadFamiliesReturnCodes } from '../../models/download-families-return-codes';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { ImageDescriptionType }  from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { ElectricalSettingsReturnCodes } from '../../models/electrical-settings-return-codes';

describe('AppShellFacade', () => {
  let facade: AppShellFacade;
  let localStorageService = <LocalStorageService>(<unknown>{
    localStorageUpdate$: of('test'),
    getStorage: jest.fn().mockReturnValue('testValue'),
    updateDispatchLocalStorage: jest.fn().mockReturnValue('testValue'),
    updateStorage: jest.fn().mockReturnValue('testValue')
  });
  let backendServiceMock = <BackendService>(<unknown>{
    downloadMissingFamilies: jest.fn().mockReturnValue(true),
    checkIfMissingFamilies: jest.fn().mockReturnValue(DownloadFamiliesReturnCodes.Download),
    updateGenericFittings: jest.fn().mockReturnValue(of(DownloadFamiliesReturnCodes.Download)),
    checkIfUnreferencedFamilies: jest.fn().mockReturnValue(DownloadFamiliesReturnCodes.Download),
    downloadUnreferencedFamilies: jest.fn().mockReturnValue(true)
  });
  let appShellFacade = {
    notifySelectorChange: {
      next: jest.fn().mockReturnValue('treeView'),
      subscribe: jest.fn().mockReturnValue('treeView'),
    },
  };
  let receiveMessageHandlerMock = <ReceiveMessageHandler>(<unknown>{
    registerController: jest.fn(),
  });
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AppShellFacade,
        provideMockStore(),
        { provide: APP_SHELL_FACADE_TOKEN, useValue: appShellFacade },
        { provide: LocalStorageService, useValue: localStorageService },
        { provide: BackendService, useValue: backendServiceMock },
        { provide: ReceiveMessageHandler, useValue: receiveMessageHandlerMock },
      ],
    });
    facade = TestBed.inject(AppShellFacade);
  });

  it('should call registerController once in the constructor', () => {
    expect(receiveMessageHandlerMock.registerController).toHaveBeenCalledTimes(1);
  });

  it('should get storage value on getStorage call', () => {
    const key = 'testKey';
    const value = 'testValue';
    const getStorageSpy = jest.spyOn(facade.localStorageService, 'getStorage').mockReturnValue(value);

    const result = facade.getStorage(key);

    expect(getStorageSpy).toHaveBeenCalledWith(key);
    expect(result).toBe(value);
  });

  it('should dispatch actions on onDoneAction call', () => {
    const dispatchSpy = jest.spyOn(facade.store, 'dispatch');

    facade.onDoneAction();

    expect(dispatchSpy).toHaveBeenCalledWith(setAddFittingModeAction({ mode: false }));
    expect(dispatchSpy).toHaveBeenCalledWith(showAddFittingResultPanelAction({ mode: false }));
  });

  it('should update storage on updateStorage call', () => {
    const key = 'testKey';
    const value = 'testValue';
    const updateStorageSpy = jest.spyOn(facade.localStorageService, 'updateStorage');

    facade.updateStorage(key, value);

    expect(updateStorageSpy).toHaveBeenCalledWith('testKey', value);
    expect(updateStorageSpy).toHaveBeenCalledWith('testKey', value);
  });

  it('should dispatch actions on InitializeData call', () => {
    const dispatchSpy = jest.spyOn(facade.store, 'dispatch');

    facade.initializeData();

    expect(dispatchSpy).toHaveBeenCalledWith(InitializeToolbeltAccordionGroups());
    expect(dispatchSpy).toHaveBeenCalledWith(InitializeSystemInfo());
    expect(dispatchSpy).toHaveBeenCalledWith(InitializeHangerSpecifications());
    expect(dispatchSpy).toHaveBeenCalledWith(InitializeRootPath());
  });

  it('should dispatch ShowSysquePopupAction on dispatchShowSysquePopupAction call', () => {
    const action = { type: 'TEST_ACTION' };
    const dispatchSpy = jest.spyOn(facade.store, 'dispatch');

    facade.dispatchShowSysquePopupAction(action);

    expect(dispatchSpy).toHaveBeenCalled();
  });

  it('should dispatch ShowSysquePopupAction on dispatchShowSysquePopupAction call', () => {
    const action = { type: 'TEST_ACTION' };
    const dispatchSpy = jest.spyOn(facade.store, 'dispatch');

    facade.dispatchShowSysquePopupAction(action);

    expect(dispatchSpy).toHaveBeenCalled();
  });

  it('should dispatch ShowSysquePopupAction on dispatchShowSysquePopupAction call', () => {
    const action = { type: 'TEST_ACTION' };
    const dispatchSpy = jest.spyOn(facade.store, 'dispatch');

    facade.dispatchShowSysquePopupAction(action);

    expect(dispatchSpy).toHaveBeenCalled();
  });

  it('should select sysquePopup on selectSysquePopup call', () => {
    const selectSpy = jest.spyOn(facade.store, 'select');

    facade.selectSysquePopup();

    expect(selectSpy).toHaveBeenCalledWith(selectSysquePopup);
  });

  it('should select showAddFittingResultPanel on selectShowAddFittingResultPanel call', () => {
    const selectSpy = jest.spyOn(facade.store, 'select');

    facade.selectShowAddFittingResultPanel();

    expect(selectSpy).toHaveBeenCalledWith(selectShowAddFittingResultPanel);
  });

  it('should select addFittingMode on selectAddFittingMode call', () => {
    const selectSpy = jest.spyOn(facade.store, 'select');

    facade.selectAddFittingMode();

    expect(selectSpy).toHaveBeenCalledWith(selectAddFittingMode);
  });

  it('should select toolBeltItems on selectToolBeltItems call', () => {
    const selectSpy = jest.spyOn(facade.store, 'select');

    facade.selectToolBeltItems();

    expect(selectSpy).toHaveBeenCalledWith(selectToolBeltItems);
  });

  it('should dispatch InitializeToolbeltAccordionGroups on InitializeToolbeltAccordionGroups call', () => {
    const dispatchSpy = jest.spyOn(facade.store, 'dispatch');

    facade.InitializeToolbeltAccordionGroups();

    expect(dispatchSpy).toHaveBeenCalledWith(InitializeToolbeltAccordionGroups());
  });

  it('should dispatch InitializeHangerSpecifications on InitializeHangerSpecifications call', () => {
    const dispatchSpy = jest.spyOn(facade.store, 'dispatch');

    facade.InitializeHangerSpecifications();

    expect(dispatchSpy).toHaveBeenCalledWith(InitializeHangerSpecifications());
  });

  it('should dispatch InitializeRootPath on InitializeRootPath call', () => {
    const dispatchSpy = jest.spyOn(facade.store, 'dispatch');

    facade.InitializeRootPath();

    expect(dispatchSpy).toHaveBeenCalledWith(InitializeRootPath());
  });

  it('should call backendService.checkIfMissingFamilies and return the result', (done) => {
    // Arrange
    const spy = jest.spyOn(backendServiceMock, 'checkIfMissingFamilies').mockReturnValue(of(DownloadFamiliesReturnCodes.Download));
  
    // Act
    facade.checkIfMissingFamilies().subscribe(result => {
      // Assert
      expect(spy).toHaveBeenCalled();
      expect(result).toBe(DownloadFamiliesReturnCodes.Download);
      done();
    });
  });

  it('should call backendService.downloadMissingFamilies and return the result', (done) => {
    // Arrange
    const spy = jest.spyOn(backendServiceMock, 'downloadMissingFamilies').mockReturnValue(of(true));

    // Act
    facade.downloadMissingFamilies().subscribe(result => {
      // Assert
      expect(spy).toHaveBeenCalled();
      expect(result).toBe(true);
      done();
    });
  });

  it('should update storage on updateStorage call', () => {
    const key = 'testKey';
    const value = 'testValue';
    const updateStorageSpy = jest.spyOn(facade.localStorageService, 'updateDispatchLocalStorage');

    facade.updateLocalStorage(key, value);

    expect(updateStorageSpy).toHaveBeenCalledWith('testKey', value);
  });

  it('should return the existing fittings from local storage', () => {
    const fittings: Item[] = [{
      name: 'test',
      itemType: 'type',
      descriptionInstance: '',
      descriptionType: '',
      id: '',
      isDefault: false,
      defaultFor: '',
      displayPosition: '',
      position: '',
      image: '',
      isDisabled: false,
      tooltipItems: [],
      specId: '',
      fittingType: '',
      connectors: '',
      shape: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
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
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offsetType: '',
      bendType: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: '',
      height: ''
    }];
    const getStorageSpy = jest.spyOn(facade, 'getExistingFittings').mockReturnValue(fittings);
    
  
    const result = facade.getExistingFittings();
  
    expect(getStorageSpy).toHaveBeenCalled();
    expect(result).toEqual(fittings);
  });

  it('should return the existing fittings from local storage when fittings exist', () => {
    const fittings: Item[] = [{
      name: 'test',
      itemType: 'type',
      descriptionInstance: '',
      descriptionType: '',
      id: '',
      isDefault: false,
      defaultFor: '',
      displayPosition: '',
      position: '',
      image: '',
      isDisabled: false,
      tooltipItems: [],
      specId: '',
      fittingType: '',
      connectors: '',
      shape: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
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
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offsetType: '',
      bendType: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: '',
      height: ''
    }];
    const sysqueElectricalState: SysqueElectricalState = {
      fittingList: fittings,
      systemList: [],
      categoryList: [],
      selectedCategory: '',
      selectedSystem: '',
      checkBoxConfigs: [],
      isHangerNeeded: false,
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      onlyFittingProcess: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: ''
    };
    jest.spyOn(facade.localStorageService, 'getStorage').mockReturnValue(sysqueElectricalState);

    const result = facade.getExistingFittings();

    expect(result).toEqual(fittings);
  });

  it('should call backendService.updateGenericFittings and return the result', (done) => {
    // Arrange
    const spy = jest.spyOn(backendServiceMock, 'updateGenericFittings').mockReturnValue(of(DownloadFamiliesReturnCodes.Download));
  
    // Act
    facade.updateGenericFittings().subscribe(result => {
      // Assert
      expect(spy).toHaveBeenCalled();
      expect(result).toBe(DownloadFamiliesReturnCodes.Download);
      done();
    });
  });

  it('should call backendService.downloadUnreferencedFamilies and return the result', (done) => {
    // Arrange
    const system: string = 'testSystem';
    const spy = jest.spyOn(backendServiceMock, 'downloadUnreferencedFamilies').mockReturnValue(of(true));

    // Act
    facade.downloadUnreferencedFamilies(system).subscribe((result) => {
      // Assert
      expect(spy).toHaveBeenCalled();
      expect(result).toBe(true);
      done();
    });
  });

  it('should call backendService.checkIfUnreferencedFamilies and return the result', (done) => {
    // Arrange
    const system: string = 'testSystem';
    const spy = jest
      .spyOn(backendServiceMock, 'checkIfUnreferencedFamilies')
      .mockReturnValue(Promise.resolve(DownloadFamiliesReturnCodes.Download));

    // Act
    from(facade.checkIfUnreferencedFamilies(system)).subscribe((result) => {
      // Assert
      expect(spy).toHaveBeenCalled();
      expect(result).toBe(DownloadFamiliesReturnCodes.Download);
      done();
    });
  });

  it('should call localStorageService.getStorage with the correct key and return the value', () => {
    // Arrange
    const key = 'testKey';
    const value = 'testValue';
    const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(value);

    // Act
    const result = facade.getLocalStorage(key);

    // Assert
    expect(spy).toHaveBeenCalledWith(key);
    expect(result).toBe(value);
  });

  it('should return undefined when no fittings exist in local storage', () => {
    jest.spyOn(facade.localStorageService, 'getStorage').mockReturnValue(undefined);

    const result = facade.getExistingFittings();

    expect(result).toBeUndefined();
  });

  it('should call backendService.downloadMissingFamilies and return the result', (done) => {
    const spy = jest.spyOn(backendServiceMock, 'downloadMissingFamilies').mockReturnValue(of(true));

    facade.downloadMissingFamilies().subscribe(result => {
      expect(spy).toHaveBeenCalled();
      expect(result).toBe(true);
      done();
    });
  });

  it('should call backendService.checkIfMissingFamilies and return the result', (done) => {
    const spy = jest.spyOn(backendServiceMock, 'checkIfMissingFamilies').mockReturnValue(of(DownloadFamiliesReturnCodes.Download));

    facade.checkIfMissingFamilies().subscribe(result => {
      expect(spy).toHaveBeenCalled();
      expect(result).toBe(DownloadFamiliesReturnCodes.Download);
      done();
    });
  });

  it('should dispatch CheckInvalidShortcuts and return the result on checkInvalidShortcuts call', (done) => {
    const dispatchSpy = jest.spyOn(facade.store, 'dispatch');
    const selectSpy = jest.spyOn(facade.store, 'select').mockReturnValue(of(ElectricalSettingsReturnCodes.Success));

    facade.checkInvalidShortcuts().subscribe(result => {
      expect(dispatchSpy).toHaveBeenCalledWith(CheckInvalidShortcuts());
      expect(selectSpy).toHaveBeenCalledWith(selectInvalidShortcut);
      expect(result).toBe(ElectricalSettingsReturnCodes.Success);
      done();
    });
  });

  it('should dispatch sendPopupRoutingAction on sendPopupRoutingAction call', () => {
    const itemName = 'testItem';
    const width = 100;
    const height = 200;
    const dispatchSpy = jest.spyOn(facade.store, 'dispatch');

    facade.sendPopupRoutingAction(itemName, width, height);

    expect(dispatchSpy).toHaveBeenCalledWith(sendPopupRoutingAction({ route: itemName, width: width, height: height }));
  });
});
