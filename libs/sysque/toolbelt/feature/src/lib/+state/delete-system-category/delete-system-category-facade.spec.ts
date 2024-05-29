/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DeleteSystemCategoryFacade } from './delete-system-category-facade';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { BackendService } from '../../../../../utils/src';
import { CategoryOptionsReturnCodes } from '../../models/category-options-return-codes';

describe('DeleteSystemFacade', () => {
  let facade: DeleteSystemCategoryFacade;
  let localStorageService: LocalStorageService;
  let backendService: BackendService;
  let store: Store;

  localStorageService = {} as LocalStorageService;
  backendService = {} as BackendService;
  backendService.messageHandler = {} as any;
  store = {} as Store;

  beforeEach(() => {
    localStorage.getStorage = jest.fn().mockReturnValue('test');
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        DeleteSystemCategoryFacade,
        {
          provide: LocalStorageService,
          useClass: localStorageService,
        },
        {
          provide: BackendService,
          useClass: backendService,
        },
      ],
    });

    facade = new DeleteSystemCategoryFacade(localStorageService, store, backendService);
  });

  it('should resize window', () => {
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(of(true));
    const sendRequestSpy = jest.spyOn(backendService.messageHandler, 'sendRequest');
    const height = 500;
    facade.windowResize(height);
    expect(sendRequestSpy).toHaveBeenCalledWith('ChangeHeight', [height]);
  });

  it('should update system info', () => {
    const systemName = 'testSystem';
    store.select = jest.fn().mockReturnValue(of(['test']));
    store.dispatch = jest.fn();
    const data: SystemInfo[] = [
      {
        name: 'test1',
        unitType: 'test2',
        id: '1',
        inVisibility: 'test3',
        systemShape: 'test',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'test3',
        unitType: 'test2',
        id: '2',
        inVisibility: 'test3',
        systemShape: 'test',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    const dispatch = jest.spyOn(store, 'dispatch');
    facade.updateSystemInfo(systemName);
    expect(dispatch).toHaveBeenCalled();
  });

  it('should get a localStorage item when getLocalStorageItem is called', () => {
    const value = 'test';
    localStorageService.getStorage = jest.fn().mockReturnValue('test');

    const result = facade.getSystemState();
    expect(result).toEqual(value);
  });

  it('should close window', () => {
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(of(true));
    const sendRequestSpy = jest.spyOn(backendService.messageHandler, 'sendRequest');
    facade.closeWindow();
    expect(sendRequestSpy).toHaveBeenCalledWith('OnCloseWindow');
  });

  it('should delete system', (done) => {
    const nameOfRequest = 'DeleteSystem';
    const systemName = 'testSystem';
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(of(true));
    const sendRequestSpy = jest.spyOn(backendService.messageHandler, 'sendRequest').mockReturnValue(of(true));

    facade.deleteSystem(nameOfRequest, systemName).subscribe((result) => {
      expect(sendRequestSpy).toHaveBeenCalledWith(nameOfRequest, [systemName]);
      expect(result).toBe(true);
      done();
    });
  });

  it('should delete category', () => {
    const nameOfRequest = 'DeleteCategory';
    const categoryName = 'testCategory';
    const systemName = 'testSystem';
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(CategoryOptionsReturnCodes.Success);
    const sendRequestSpy = jest.spyOn(backendService.messageHandler, 'sendRequest').mockReturnValue(CategoryOptionsReturnCodes.Success);

    const result = facade.deleteCategory(nameOfRequest, categoryName, systemName);
    
    expect(sendRequestSpy).toHaveBeenCalledWith(nameOfRequest, [categoryName, systemName]);
    expect(result).toBe(CategoryOptionsReturnCodes.Success);
  });

  it('should dispatch show window when is called', () => {
    backendService.onShowWindow = jest.fn();
    const spy = jest.spyOn(backendService, 'onShowWindow');
    facade.showWindow();
    expect(spy).toHaveBeenCalled();
  });
});
