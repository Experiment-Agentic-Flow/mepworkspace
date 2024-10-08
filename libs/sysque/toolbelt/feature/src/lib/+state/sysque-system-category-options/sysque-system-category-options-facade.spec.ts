/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { SystemCategoryOptionsFacade } from './sysque-system-category-options-facade';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { select, Store } from '@ngrx/store';
import { BackendService } from '../../../../../utils/src';
import { GlobalConstants } from '../../constants/global-constants';
import { SystemOptionsReturnCodes } from '../../sysque-system-category-options/sysque-system-category-options.component';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';

describe('SystemCategoryOptionsFacade', () => {
  let facade: SystemCategoryOptionsFacade;
  let localStorageService: LocalStorageService;
  let backendService: BackendService;
  let store: Store;
  let mockGetSystemState: jest.SpyInstance;

  localStorageService = {} as LocalStorageService;
  localStorageService = {
    getStorage: jest.fn().mockReturnValue('test'),
    updateDispatchLocalStorage: jest.fn()
  }as unknown as LocalStorageService;
  backendService = {} as BackendService;
  backendService.messageHandler = {
    sendRequestAsync: jest.fn(),
  } as any;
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
      ],
    });

    facade = new SystemCategoryOptionsFacade(localStorageService, store, backendService);
    mockGetSystemState = jest.spyOn(facade, 'getSystemState').mockReturnValue({
      systemList: [],
    } as unknown as SysqueElectricalState);
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  it('should request system options Create', () => {
    const systemName = 'test1';
    const selectedCategory = 'test2';
    const selectSpy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync');
    selectSpy.mockReturnValue(Promise.resolve(SystemOptionsReturnCodes.Success));

    facade.requestSystemOptions(GlobalConstants.CreateSystemRequestName, systemName, selectedCategory);

    expect(selectSpy).toHaveBeenCalledWith(GlobalConstants.CreateSystemRequestName, [systemName, selectedCategory]);
  });

  it('should request system options Rename/Apply', () => {
    const systemName = 'test1';
    const selectedCategory = 'test2';
    const oldSystemName = 'oldTest';
    const selectSpy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync');
    selectSpy.mockReturnValue(Promise.resolve(SystemOptionsReturnCodes.Success));
    facade.requestSystemOptions(GlobalConstants.RenameSystemRequestName, systemName, selectedCategory, oldSystemName);
    expect(selectSpy).toHaveBeenCalledWith(GlobalConstants.RenameSystemRequestName, [
      systemName,
      oldSystemName,
      selectedCategory,
    ]);
  });

  it('should request system options Duplicate', () => {
    const systemName = 'test1';
    const selectedSystem = 'test2';
    backendService.messageHandler.sendRequestAsync = jest.fn().mockReturnValue(of(true));
    const selectSpy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync');
    facade.requestSystemOptions(GlobalConstants.DuplicateSystemRequestName, systemName, selectedSystem);
    expect(selectSpy).toHaveBeenCalledWith(GlobalConstants.DuplicateSystemRequestName, [systemName, selectedSystem]);
  });

  it('should request category options Create', () => {
    const systemName = 'test1';
    const newCategoryName = 'test2';
    backendService.messageHandler.sendRequestAsync = jest.fn().mockReturnValue(of(true));
    const selectSpy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync');

    facade.requestCategoryOptions(GlobalConstants.CreateCategoryRequestName, newCategoryName, systemName);

    expect(selectSpy).toHaveBeenCalledWith(GlobalConstants.CreateCategoryRequestName, [newCategoryName, systemName]);
  });

  it('should request category options Rename', () => {
    const systemName = 'test1';
    const newCategoryName = 'test2';
    const oldCategoryName = 'oldTest';
    backendService.messageHandler.sendRequestAsync = jest.fn().mockReturnValue(of(true));
    const selectSpy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync');

    facade.requestCategoryOptions('test', newCategoryName, systemName, oldCategoryName);

    expect(selectSpy).toHaveBeenCalledWith('test', [newCategoryName, systemName, oldCategoryName]);
  });

  it('should close window', () => {
    backendService.messageHandler.sendRequestAsync = jest.fn().mockReturnValue(of(true));
    const sendRequestSpy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync');
    facade.closeWindow();
    expect(sendRequestSpy).toHaveBeenCalledWith(GlobalConstants.OnCloseWindow);
  });

  it('should resize window', () => {
    const height = 500;
    backendService.messageHandler.sendRequestAsync = jest.fn().mockReturnValue(of(true));
    const sendRequestSpy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync');
    facade.windowResize(height);
    expect(sendRequestSpy).toHaveBeenCalledWith(GlobalConstants.ChangeHeight, [height]);
  });

  it('should update system info and call localStorageService.updateDispatchLocalStorage', () => {
    const systems: SystemInfo[] = [
      { id: 1, name: 'System1' },
      { id: 2, name: 'System2' },
    ] as unknown as SystemInfo[];
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    facade.updateSystemInfo(systems);

    expect(mockGetSystemState).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      { systemList: systems }
    );
  });

it('should update state service and call localStorageService.updateDispatchLocalStorage', () => {
    const categories: TabDescription[] = [{ id: 1, name: 'Category1' }, { id: 2, name: 'Category2' }] as unknown as TabDescription[];
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');
    
    facade.updateStateService(categories);

    expect(mockGetSystemState).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      { 
        categoryList: categories,
        systemList: [] 
      }
    );
  });

  it('should get a systemState item when getSystemState is called', () => {
    localStorage.getStorage = jest.fn().mockReturnValue('test');
    const value = {"systemList": []};

    const result = facade.getSystemState();

    expect(result).toEqual(value);
  });

  it('should get a system shape when getSystemShape is called', () => {
    // Arrange
    const systemName = 'test';
    const expectedResult = 'Conduit';

    // Act
    facade.getSystemShape(systemName).subscribe((result) => {
      // Assert
      expect(result).toEqual(expectedResult);
    });
  });
});
