/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { ConfigurationLocationFacade } from './configuration-location-facade';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { CallsService } from '../../../../../utils/src/lib/backend-calls/calls-backend-service';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { Observable, of } from 'rxjs';
import { ConfigurationLocationState } from './configuration-location-reducer';
import { ConfigurationLocationPath, ConfigurationLocationReturnCodes } from '../../models/configuration-location-return-codes';
import { provideMockActions } from '@ngrx/effects/testing';
import { selectFolderPath } from './configuration-location-selector';
import { SystemStateManager } from '../../../../../utils/src/lib/system-state-manager.service';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { GlobalConstants } from '../../constants/global-constants';

describe('ConfigurationLocationFacade', () => {
  let actions$: Observable<any>;
  let backendCallsService = <CallsService>(<unknown>{
    messageHandler: {
      sendRequestAsync: jest.fn(),
    }
  });
  const localStorage = <LocalStorageService>{};
  let facade: ConfigurationLocationFacade;
  let store: MockStore<ConfigurationLocationState>;
  let state: ConfigurationLocationState;
  let stateManager: SystemStateManager;
  const initialState = {
    folderPath: 'test',
    statusCode: ConfigurationLocationReturnCodes.Success,
  };

  beforeEach(() => {
    backendCallsService.onCloseWindow = jest.fn(() => of(true));
    backendCallsService.onWindowResize = jest.fn(() => of(true));
    localStorage.getStorage = jest.fn().mockReturnValue('test');
    localStorage.updateDispatchLocalStorage = jest.fn();

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ConfigurationLocationFacade,
        provideMockActions(() => actions$),
        { provide: CallsService, useValue: backendCallsService },
        { provide: LocalStorageService, useValue: localStorage},
        { provide: SystemStateManager, useValue: {getDockedModeState : jest.fn()}},
        provideMockStore({ initialState }),
      ],
    });
    store = TestBed.inject(MockStore);
    stateManager = TestBed.inject(SystemStateManager);

    facade = new ConfigurationLocationFacade(store, backendCallsService, localStorage, stateManager);

    state = {
      folderPath: 'test',
      statusCode: ConfigurationLocationReturnCodes.Success,
    };
    store.setState(state);
  });

  it('should close window', () => {
    jest.spyOn(backendCallsService, 'onCloseWindow');
    facade.closeWindow().subscribe((result) => {
      expect(result).toBe(true);
    });
    expect(backendCallsService.onCloseWindow).toHaveBeenCalledWith(GlobalConstants.OnCloseWindow);
  });

  it('should resize window', () => {
    facade.windowResize(500);
    expect(backendCallsService.onWindowResize).toHaveBeenCalledWith(GlobalConstants.ChangeDimensions, 500);
  });

  it('should dispatch an action for selecting the folder path', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    facade.folderSelection();
    expect(dispatchSpy).toHaveBeenCalled();
  });

  it('should select the folder path', () => {
    const selectSpy = jest.spyOn(store, 'select');
    selectFolderPath.projector(state);
    facade.getNewFolderPath().subscribe((result) => {
      expect(result).toBe('test');
    });
    expect(selectSpy).toHaveBeenCalled();
  });

  it('should update local storage', () => {
    const key = 'test';
    const value = 'test-1';
    const spy = jest.spyOn(localStorage, 'updateDispatchLocalStorage');
    facade.updateLocalStorage(key, value);
    expect(spy).toHaveBeenCalled();
  });

  it('getFolderPath should return a ConfigurationLocationPath', done => {
    const mockConfigurationLocationPath: ConfigurationLocationPath = {
      path: 'test/path',
      isLinkedProject: true
    };

    jest.spyOn(backendCallsService.messageHandler, 'sendRequestAsync').mockResolvedValue(mockConfigurationLocationPath);

    facade.getFolderPath().subscribe({
      next: path => {
        expect(path).toEqual(mockConfigurationLocationPath);
        done();
      },
      error: done.fail
    });
  });

  it('should call sendRequestAsync with "GetLastSavedConfigurationLocation" and return the result', done => {
    const expectedResponse = 'test/path';
    const spy = jest.spyOn(backendCallsService.messageHandler, 'sendRequestAsync').mockResolvedValue(expectedResponse);

    facade.revertConfigurationLocation().subscribe({
      next: (response) => {
        expect(response).toEqual(expectedResponse);
        expect(spy).toHaveBeenCalledWith(GlobalConstants.RevertConfigurationLocation);
        done();
      },
      error: done.fail
    });
  });

  it('should call sendRequestAsync with "OnApplyConfigurationLocation" and the correct parameters', done => {
    const newFolderPath = 'new/test/path';
    const isTetherConfiguration = true;
    const expectedResponse = { success: true };
    const spy = jest.spyOn(backendCallsService.messageHandler, 'sendRequestAsync').mockResolvedValue(expectedResponse);

    facade.applyNewConfigurationLocation(newFolderPath, isTetherConfiguration).subscribe({
      next: (response) => {
        expect(response).toEqual(expectedResponse);
        expect(spy).toHaveBeenCalledWith(GlobalConstants.ApplyConfigurationLocationPath, [newFolderPath, isTetherConfiguration]);
        done();
      },
      error: done.fail
    });
  });

  it('should call sendRequestAsync with "SetTetheredConfigurationLocation" and the correct path', done => {
    const path = 'test/config/path';
    const spy = jest.spyOn(backendCallsService.messageHandler, 'sendRequestAsync').mockResolvedValue(undefined);

    facade.setTetheredConfiguration(path).subscribe({
      next: () => {
        expect(spy).toHaveBeenCalledWith(GlobalConstants.SetTetherConfigurationLocationPath, [path]);
        done();
      },
      error: done.fail
    });
  });

  it('should return the docked state from stateManager', () => {
    const expectedState = new SysqueElectricalState();
    const spy = jest.spyOn(stateManager, 'getDockedModeState').mockReturnValue(expectedState);

    const dockedState = facade.getDockedState();

    expect(dockedState).toBe(expectedState);
    expect(spy).toHaveBeenCalled();
  });
});
