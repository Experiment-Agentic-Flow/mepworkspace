import { TestBed } from '@angular/core/testing';
import { ConfigurationLocationFacade } from './configuration-location-facade';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { CallsService } from '../../../../../utils/src/lib/backend-calls/calls-backend-service';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { Observable, of } from 'rxjs';
import { ConfigurationLocationState } from './configuration-location-reducer';
import { ConfigurationLocationReturnCodes } from '../../models/configuration-location-return-codes';
import { provideMockActions } from '@ngrx/effects/testing';
import { selectFolderPath } from './configuration-location-selector';
import { GlobalConstants } from '../../constants/global-constants';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';

describe('ConfigurationLocationFacade', () => {
  let actions$: Observable<any>;
  const backendCallsService = <CallsService>{};
  const localStorage = <LocalStorageService>{};
  let facade: ConfigurationLocationFacade;
  let store: MockStore<ConfigurationLocationState>;
  let state: ConfigurationLocationState;
  const initialState = {
    folderPath: 'test',
    statusCode: ConfigurationLocationReturnCodes.Success,
  };
  let backendService = <BackendService><unknown>{
    onShowWindow: jest.fn()
  };

  beforeEach(() => {
    backendCallsService.OnCloseWindow = jest.fn(() => of(true));
    backendCallsService.OnWindowResize = jest.fn(() => of(true));
    localStorage.getStorage = jest.fn().mockReturnValue('test');
    localStorage.updateStorage = jest.fn();

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ConfigurationLocationFacade,
        provideMockActions(() => actions$),
        {
          provide: CallsService,
          LocalStorageService,
          BackendService,
          useValue: backendCallsService,
          localStorage,
          backendService
        },
        provideMockStore({ initialState }),
      ],
    });
    store = TestBed.inject(MockStore);

    facade = new ConfigurationLocationFacade(store, backendCallsService, localStorage, backendService);

    state = {
      folderPath: 'test',
      statusCode: ConfigurationLocationReturnCodes.Success,
    };
    store.setState(state);
  });

  it('should show window', () => {
    const result = jest.spyOn(backendService, 'onShowWindow');
    facade.showWindow();
    expect(result).toHaveBeenCalled();
  });

  it('should close window', () => {
    jest.spyOn(backendCallsService, 'OnCloseWindow');
    facade.closeWindow().subscribe((result) => {
      expect(result).toBe(true);
    });
    expect(backendCallsService.OnCloseWindow).toHaveBeenCalledWith('OnCloseWindow');
  });

  it('should resize window', () => {
    facade.windowResize(500);
    expect(backendCallsService.OnWindowResize).toHaveBeenCalledWith('ChangeDimensions', 500);
  });

  it('should select folder path', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const selectSpy = jest.spyOn(store, 'select');
    selectFolderPath.projector(state);
    facade.folderSelection().subscribe((result) => {
      expect(result).toBe('test');
    });
    expect(dispatchSpy).toHaveBeenCalled();
    expect(selectSpy).toHaveBeenCalled();
  });

  it('should change the folder path', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    facade.updateSystemInfo();
    expect(dispatchSpy).toHaveBeenCalled();
  });

  it('should get local storage', () => {
    const key = 'test'
    const spy = jest.spyOn(localStorage, 'getStorage');
    facade.getLocalStorage(key);
    expect(spy).toHaveBeenCalledWith(key);
  });

  it('should update local storage', () => {
    const key = 'test'
    const value = 'test-1'
    const spy = jest.spyOn(localStorage, 'updateStorage');
    facade.updateLocalStorage(key, value);
    expect(spy).toHaveBeenCalled();
  });

  it('should get the folder path', () => {
    jest.spyOn(localStorage, 'getStorage').mockReturnValue('testPath');
    const result = facade.getFolderPath();
    expect(result).toBe('testPath');
    expect(localStorage.getStorage).toHaveBeenCalledWith(GlobalConstants.CONFIGURATION_LOCATION);
  });

  it('should set the folder path', () => {
    facade.setFolderPath('testPath');
    expect(localStorage.updateStorage).toHaveBeenCalledWith(GlobalConstants.CONFIGURATION_LOCATION, 'testPath');
  });
});
