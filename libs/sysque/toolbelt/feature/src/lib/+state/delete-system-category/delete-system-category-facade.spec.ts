/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DeleteSystemCategoryFacade } from './delete-system-category-facade';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { firstValueFrom, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { BackendService } from '../../../../../utils/src';
import { CategoryOptionsReturnCodes } from '../../models/category-options-return-codes';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { GlobalConstants } from '../../constants/global-constants';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';

describe('DeleteSystemFacade', () => {
  let facade: DeleteSystemCategoryFacade;
  let localStorageService: LocalStorageService;
  let backendService: BackendService;
  let store: Store;

  localStorageService = {
    updateDispatchLocalStorage: jest.fn(),
  } as unknown as LocalStorageService;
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
    backendService.messageHandler.sendRequestAsync = jest.fn().mockReturnValue(of(true));
    const sendRequestSpy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync');
    const height = 500;
    facade.windowResize(height);
    expect(sendRequestSpy).toHaveBeenCalledWith('ChangeHeight', [height]);
  });

  it('should update categoryList when categories is not null', () => {
    const systems: SystemInfo[] = [];
    const categories: TabDescription[] = [];
    const state = { categoryList: [], systemList: [] } as unknown as SysqueElectricalState;

    jest.spyOn(facade, 'getSystemState').mockReturnValue(state);

    facade.updateSystemInfo(systems, categories);

    expect(state.categoryList).toBe(categories);
    expect(state.systemList).toEqual([]);
    expect(localStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      state
    );
  });

  it('should update systemList when categories is null', () => {
    const systems: SystemInfo[] = [];
    const categories: TabDescription[] = null;
    const state = { categoryList: [], systemList: [] } as unknown as SysqueElectricalState;

    jest.spyOn(facade, 'getSystemState').mockReturnValue(state);

    facade.updateSystemInfo(systems, categories);

    expect(state.systemList).toBe(systems);
    expect(state.categoryList).toEqual([]);
    expect(localStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      state
    );
  });

  it('should get a localStorage item when getLocalStorageItem is called', () => {
    const value = 'test';
    localStorageService.getStorage = jest.fn().mockReturnValue('test');

    const result = facade.getSystemState();

    expect(result).toEqual(value);
  });

  it('should close window', () => {
    backendService.messageHandler.sendRequestAsync = jest.fn().mockReturnValue(of(true));
    const sendRequestSpy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync');
    facade.closeWindow();
    expect(sendRequestSpy).toHaveBeenCalledWith('OnCloseWindow');
  });

  it('should delete system', (done) => {
    const nameOfRequest = 'DeleteSystem';
    const systemName = 'testSystem';
    backendService.messageHandler.sendRequestAsync = jest.fn().mockReturnValue(of(true));
    const sendRequestSpy = jest
      .spyOn(backendService.messageHandler, 'sendRequestAsync')
      .mockReturnValue(Promise.resolve(true));

    facade.removeSystem(nameOfRequest, systemName).subscribe((result) => {
      expect(sendRequestSpy).toHaveBeenCalledWith(nameOfRequest, [systemName]);
      expect(result).toBe(true);
      done();
    });
  });

  it('should delete category', async () => {
    const nameOfRequest = 'DeleteCategory';
    const categoryName = 'testCategory';
    const systemName = 'testSystem';
    backendService.messageHandler.sendRequestAsync = jest.fn().mockReturnValue(CategoryOptionsReturnCodes.Success);
    const sendRequestSpy = jest
      .spyOn(backendService.messageHandler, 'sendRequestAsync')
      .mockReturnValue(Promise.resolve(CategoryOptionsReturnCodes.Success));

    const result = await firstValueFrom(facade.deleteCategory(nameOfRequest, categoryName, systemName));

    expect(sendRequestSpy).toHaveBeenCalledWith(nameOfRequest, [categoryName, systemName]);
    expect(result).toBe(CategoryOptionsReturnCodes.Success);
  });
});
