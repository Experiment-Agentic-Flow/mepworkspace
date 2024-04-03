/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { SystemCategoryOptionsFacade } from './sysque-system-category-options-facade';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { Store } from '@ngrx/store';
import { BackendService, SystemStateManager } from '../../../../../utils/src';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';

describe('SystemCategoryOptionsFacade', () => {
  let facade: SystemCategoryOptionsFacade;
  let localStorageService: LocalStorageService;
  let backendService: BackendService;
  let store: Store;
  let stateManager: SystemStateManager;

  localStorageService = {} as LocalStorageService;
  localStorageService.getStorage = jest.fn().mockReturnValue('test');
  backendService = {} as BackendService;
  backendService.messageHandler = {} as any;
  stateManager = {} as SystemStateManager;
  stateManager.getManageModeSourceState = jest.fn();
  store = {} as Store;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SystemCategoryOptionsFacade,
        {
          provide: LocalStorageService,
          useClass: localStorageService,
        },
        {
          provide: BackendService,
          useClass: backendService,
        },
        {
          provide: SystemStateManager,
          useClass: stateManager,
        }
      ],
    });

    facade = new SystemCategoryOptionsFacade(localStorageService, store, backendService, stateManager);
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  it('should request system options Create', () => {
    const systemName = 'test1';
    const selectedCategory = 'test2';
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(of(true));
    const selectSpy = jest.spyOn(backendService.messageHandler, 'sendRequest');
    facade.requestSystemOptions('OnCreateSystemDialogClick', systemName, selectedCategory);
    expect(selectSpy).toHaveBeenCalledWith('OnCreateSystemDialogClick', [systemName, selectedCategory]);
  });

  it('should request system options Rename/Apply', () => {
    const systemName = 'test1';
    const selectedCategory = 'test2';
    const oldSystemName = 'oldTest';
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(of(true));
    const selectSpy = jest.spyOn(backendService.messageHandler, 'sendRequest');
    facade.requestSystemOptions('test', systemName, selectedCategory, oldSystemName);
    expect(selectSpy).toHaveBeenCalledWith('test', [systemName, oldSystemName, selectedCategory]);
  });

  it('should request category options Create', () => {
    const systemName = 'test1';
    const newCategoryName = 'test2';
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(of(true));
    const selectSpy = jest.spyOn(backendService.messageHandler, 'sendRequest');

    facade.requestCategoryOptions('CreateCategory', newCategoryName, systemName);

    expect(selectSpy).toHaveBeenCalledWith('CreateCategory', [newCategoryName, systemName]);
  });

  it('should request category options Rename', () => {
    const systemName = 'test1';
    const newCategoryName = 'test2';
    const oldCategoryName = 'oldTest';
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(of(true));
    const selectSpy = jest.spyOn(backendService.messageHandler, 'sendRequest');

    facade.requestCategoryOptions('test', newCategoryName, systemName, oldCategoryName);

    expect(selectSpy).toHaveBeenCalledWith('test', [newCategoryName, systemName, oldCategoryName]);
  });

  it('should close window', () => {
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(of(true));
    const sendRequestSpy = jest.spyOn(backendService.messageHandler, 'sendRequest');
    facade.closeWindow();
    expect(sendRequestSpy).toHaveBeenCalledWith('OnCloseWindow');
  });

  it('should resize window', () => {
    const height = 500;
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(of(true));
    const sendRequestSpy = jest.spyOn(backendService.messageHandler, 'sendRequest');
    facade.windowResize(height);
    expect(sendRequestSpy).toHaveBeenCalledWith('ChangeHeight', [height]);
  });

  it('should update system info', () => {
    store.select = jest.fn().mockReturnValue(of(['test']));
    store.dispatch = jest.fn();
    const systemName = 'testSystem';
    const dispatch = jest.spyOn(store, 'dispatch');
    facade.updateSystemInfo(systemName);
    expect(dispatch).toHaveBeenCalled();
  });

  it('should get a systemState item when getSystemState is called', () => {
    localStorage.getItem = jest.fn().mockReturnValue('test');
    const value = 'test';

    const result = facade.getSystemState();
    expect(result).toEqual(value);
  });

  it('should dispatch show window when is called', () => {
    backendService.onShowWindow = jest.fn();
    const spy = jest.spyOn(backendService, 'onShowWindow');
    facade.showWindow();
    expect(spy).toHaveBeenCalled();
  });

  it('should get manage mode source state', () => {
    const state: SysqueElectricalState = new SysqueElectricalState();
    stateManager.getManageModeSourceState = jest.fn().mockReturnValue(state);

    const result = facade.getManageSrcState();

    expect(stateManager.getManageModeSourceState).toHaveBeenCalled();
    expect(result).toEqual(state);
  });
});
