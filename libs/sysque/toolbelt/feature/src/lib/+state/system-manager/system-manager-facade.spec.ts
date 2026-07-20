/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { GetReturnCodeAfterExport, GetVisibleInvisibleSystems } from './system-manager-actions';
import { SystemManagerFacade } from './system-manager-facade';
import { selectExportReturnCodes, selectVisibleInvisibleSystems } from './system-manager-selector';
import { SystemManagerState } from './system-manager-reducer';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TestBed } from '@angular/core/testing';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { SystemManagerExportReturnCodes } from '../../../../../../shared/ui/src/lib/enums/system-manager-export-return-codes';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { GlobalConstants } from '../../constants/global-constants';
import { SystemInfo } from '../../../../../data-access/src/lib/domain/system-info';
import { CallsService } from '../../../../../utils/src/lib/backend-calls/calls-backend-service';

describe('SystemManagerFacade', () => {
  let facade: SystemManagerFacade;
  let backendService: any;
  let callsService: any;
  let store: MockStore<SystemManagerState>;
  let state: SystemManagerState;
  let localStorageService: LocalStorageService;
  const initialState = {
    visibleInvisibleSystems: [],
    returnCodeExport: SystemManagerExportReturnCodes.Success,
  };

  localStorageService = {} as LocalStorageService;
  localStorageService.updateDispatchLocalStorage = jest.fn();
  localStorageService.getStorage = jest.fn();

  beforeEach(() => {
    backendService = {
      changeDialogHeight: jest.fn(),
      messageHandler: {
        sendRequestAsync: jest.fn(),
      },
    };
    callsService = {
      onWindowResize: jest.fn(),
    };
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SystemManagerFacade,
        { provide: BackendService, useValue: backendService },
        { provide: CallsService, useValue: callsService },
        { provide: LocalStorageService, useValue: localStorageService },
        provideMockStore({ initialState }),
      ],
    });

    store = TestBed.inject(MockStore);
    facade = new SystemManagerFacade(backendService, callsService, store, localStorageService);
    state = {
      visibleInvisibleSystems: [],
      returnCodeExport: SystemManagerExportReturnCodes.Success,
    };
    store.setState(state);
  });

  it('should call callsService.onWindowResize when window is resizing', () => {
    // Arrange
    const height = 20;

    // Act
    facade.onWindowResize(height);

    // Assert
    expect(callsService.onWindowResize).toHaveBeenCalled();
  });

  it('should dispatch GetVisibleInvisibleSystems action and select visibleInvisibleSystems from store when getVisibleInvisibleSystems is called', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const selectSpy = jest.spyOn(store, 'select');
    facade.getVisibleInvisibleSystems();
    expect(dispatchSpy).toHaveBeenCalledWith(GetVisibleInvisibleSystems());
    expect(selectSpy).toHaveBeenCalledWith(selectVisibleInvisibleSystems);
  });

  it('should dispatch onExportClick action and select return code for export', () => {
    const selectedSystems = ['test', 'test-1', 'test-2'];
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const selectSpy = jest.spyOn(store, 'select');
    facade.onExportClick(selectedSystems);
    expect(dispatchSpy).toHaveBeenCalledWith(GetReturnCodeAfterExport({ selectedSystems }));
    expect(selectSpy).toHaveBeenCalledWith(selectExportReturnCodes);
  });

  it('should dispatch onSystemManagerItemClick action and select return code for export', () => {
    const width = 20;
    const height = 20;
    const route = 'route';
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.onSystemManagerItemClick(route, width, height);

    expect(dispatchSpy).toHaveBeenCalled();
  });

  it('should dispatch browseFile action and select return code for export', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const selectSpy = jest.spyOn(store, 'select');

    facade.browseFile();

    expect(dispatchSpy).toHaveBeenCalled();
    expect(selectSpy).toHaveBeenCalled();
  });

  it('should update local storage', () => {
    const key = 'key';
    const value = 'value';
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    facade.updateLocalStorage(key, value);

    expect(spy).toHaveBeenCalledWith(key, value);
  });

  it('should get state from local storage', () => {
    const spy = jest.spyOn(localStorageService, 'getStorage');

    facade.getState();

    expect(spy).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
  });

  it('should call from backendService sendRequestAsync for saveSystemsChanges', () => {
    // Arrange
    const systems: SystemInfo[] = [];
    jest
      .spyOn(backendService.messageHandler, 'sendRequestAsync')
      .mockReturnValue(Promise.resolve(SystemManagerExportReturnCodes.Success));

    // Act
    facade.saveSystemsChanges(systems);

    // Assert
    expect(backendService.messageHandler.sendRequestAsync).toHaveBeenCalledWith(GlobalConstants.SaveSystemsChanges, [
      systems,
    ]);
  });
});
