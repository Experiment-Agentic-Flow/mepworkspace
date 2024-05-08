/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { SystemCategoryOptionsFacade } from './sysque-system-category-options-facade';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { Store } from '@ngrx/store';
import { BackendService } from '../../../../../utils/src';
import { GlobalConstants } from '../../constants/global-constants';

describe('SystemCategoryOptionsFacade', () => {
  let facade: SystemCategoryOptionsFacade;
  let localStorageService: LocalStorageService;
  let backendService: BackendService;
  let store: Store;

  localStorageService = {} as LocalStorageService;
  localStorageService.getStorage = jest.fn().mockReturnValue('test');
  backendService = {} as BackendService;
  backendService.messageHandler = {} as any;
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
        }
      ],
    });

    facade = new SystemCategoryOptionsFacade(localStorageService, store, backendService);
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  it('should request system options Create', () => {
    const systemName = 'test1';
    const selectedCategory = 'test2';
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(of(true));
    const selectSpy = jest.spyOn(backendService.messageHandler, 'sendRequest');
    facade.requestSystemOptions(GlobalConstants.OnCreateSystemDialogClick, systemName, selectedCategory);
    expect(selectSpy).toHaveBeenCalledWith(GlobalConstants.OnCreateSystemDialogClick, [systemName, selectedCategory]);
  });

  it('should request system options Rename/Apply', () => {
    const systemName = 'test1';
    const selectedCategory = 'test2';
    const oldSystemName = 'oldTest';
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(of(true));
    const selectSpy = jest.spyOn(backendService.messageHandler, 'sendRequest');
    facade.requestSystemOptions(GlobalConstants.OnRenameSystemDialogClick, systemName, selectedCategory, oldSystemName);
    expect(selectSpy).toHaveBeenCalledWith(GlobalConstants.OnRenameSystemDialogClick, [systemName, oldSystemName, selectedCategory]);
  });

  it('should request system options Duplicate', () => {
    const systemName = 'test1';
    const selectedSystem = 'test2';
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(of(true));
    const selectSpy = jest.spyOn(backendService.messageHandler, 'sendRequest');
    facade.requestSystemOptions(GlobalConstants.DuplicateSystemRequestName, systemName, selectedSystem);
    expect(selectSpy).toHaveBeenCalledWith(GlobalConstants.DuplicateSystemRequestName, [systemName, selectedSystem]);
  });

  it('should request category options Create', () => {
    const systemName = 'test1';
    const newCategoryName = 'test2';
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(of(true));
    const selectSpy = jest.spyOn(backendService.messageHandler, 'sendRequest');

    facade.requestCategoryOptions(GlobalConstants.CreateCategoryReuqestName, newCategoryName, systemName);

    expect(selectSpy).toHaveBeenCalledWith(GlobalConstants.CreateCategoryReuqestName, [newCategoryName, systemName]);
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
    expect(sendRequestSpy).toHaveBeenCalledWith(GlobalConstants.OnCloseWindow);
  });

  it('should resize window', () => {
    const height = 500;
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(of(true));
    const sendRequestSpy = jest.spyOn(backendService.messageHandler, 'sendRequest');
    facade.windowResize(height);
    expect(sendRequestSpy).toHaveBeenCalledWith(GlobalConstants.ChangeHeight, [height]);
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
});
