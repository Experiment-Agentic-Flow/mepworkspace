/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { AppShellFacade } from './app-shell-facade';
import {
  InitializeHangerSpecifications,
  InitializeRootPath,
  InitializeSystemInfo,
  InitializeToolbeltAccordionGroups,
  setAddFittingModeAction,
} from '../toolbelt.actions';
import { showAddFittingResultPanelAction } from '../curate-search/curate-search-actions';
import { of } from 'rxjs';
import { LocalStorageService } from '../../../../../../toolbelt/utils/src/lib/local-storage/local-storage.service';
import { TestBed } from '@angular/core/testing';
import { APP_SHELL_FACADE_TOKEN } from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/app-shell-facade-interface';
import { selectAddFittingMode, selectSysquePopup, selectSystemInfo, selectToolBeltItems } from '../tool-belt.selector';
import { selectShowAddFittingResultPanel } from '../curate-search/curate-search-selector';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { jest } from '@jest/globals';
import { DownloadFamiliesReturnCodes } from '../../models/download-families-return-codes';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { ImageDescriptionType }  from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { GlobalConstants } from '../../constants/global-constants';

describe('AppShellFacade', () => {
  let store: MockStore;
  let facade: AppShellFacade;
  let localStorageService = <LocalStorageService>(<unknown>{
    localStorageUpdate$: of('test'),
    getStorage: jest.fn().mockReturnValue('testValue'),
    updateStorage: jest.fn().mockReturnValue('testValue'),
    updateDispatchLocalStorage: jest.fn().mockReturnValue('testValue'),
  });
  let backendServiceMock = <BackendService>(<unknown>{
    downloadMissingFamilies: jest.fn().mockReturnValue(true),
    checkIfMissingFamilies: jest.fn().mockReturnValue(DownloadFamiliesReturnCodes.Download),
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
    store = TestBed.inject(MockStore);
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

  it('should select systemInfo on selectSystemInfo call', () => {
    const selectSpy = jest.spyOn(facade.store, 'select');

    facade.selectSystemInfo();

    expect(selectSpy).toHaveBeenCalledWith(selectSystemInfo);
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

  it('should dispatch InitializeSystemInfo on InitializeSystemInfo call', () => {
    const dispatchSpy = jest.spyOn(facade.store, 'dispatch');

    facade.InitializeSystemInfo();

    expect(dispatchSpy).toHaveBeenCalledWith(InitializeSystemInfo());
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

  it('should call backendService.downloadMissingFamilies and return the result', (done) => {
    const spy = jest.spyOn(facade, 'downloadMissingFamilies').mockReturnValue(of(true));
    facade.downloadMissingFamilies().subscribe(result => {
      expect(spy).toHaveBeenCalled();
      expect(result).toBe(true);
      done();
    });
  });

  it('should call backendService.checkIfMissingFamilies and return the result', (done) => {
    const spy = jest.spyOn(facade, 'checkIfMissingFamilies').mockReturnValue(of(DownloadFamiliesReturnCodes.Download));
  
    facade.checkIfMissingFamilies().subscribe(result => {
      expect(spy).toHaveBeenCalled();
      expect(result).toBe(DownloadFamiliesReturnCodes.Download);
      done();
    });
  });

  it('should update storage on updateStorage call', () => {
    const key = 'testKey';
    const value = 'testValue';
    const updateStorageSpy = jest.spyOn(facade.localStorageService, 'updateStorage');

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
      distFromCouplings: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorRodLength: '',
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
      height: '',
      fullPath: ''
    }];
    const getStorageSpy = jest.spyOn(facade.localStorageService, 'getStorage').mockReturnValue(fittings);
  
    const result = facade.getExistingFittings();
  
    expect(getStorageSpy).toHaveBeenCalledWith(GlobalConstants.EXISTING_FITTING_LIST);
    expect(result).toEqual(fittings);
  });
});
