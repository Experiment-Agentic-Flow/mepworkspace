/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { FittingPrioritizationFacade } from './fitting-prioritization-facade';
import { TestBed } from '@angular/core/testing';
import { BackendService, LocalStorageService } from '../../../../../utils/src';
import { of } from 'rxjs';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';

describe('FittingPrioritizationFacade', () => {
  let facade: FittingPrioritizationFacade;
  let backendService: BackendService;
  let localStorageService: LocalStorageService;

  backendService = {} as BackendService;
  backendService.messageHandler = {} as any;
  backendService.changeDialogHeight = jest.fn();
  backendService.onCloseWindow = jest.fn();

  localStorageService = {} as LocalStorageService;
  localStorageService.getStorage = jest.fn();


  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        FittingPrioritizationFacade,
        { provide: BackendService, useClass: backendService },
        { provide: LocalStorageService, useClass: localStorageService },
      ],
    });

    facade = new FittingPrioritizationFacade(backendService, localStorageService);
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  it('should close window', () => {
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(of(true));
    const sendRequestSpy = jest.spyOn(backendService, 'onCloseWindow');

    facade.closeWindow();

    expect(sendRequestSpy).toHaveBeenCalled();
  });

  it('should resize window', () => {
    const height = 500;
    const sendRequestSpy = jest.spyOn(backendService, 'changeDialogHeight');

    facade.windowResize(height);

    expect(sendRequestSpy).toHaveBeenCalled();
  });

  it('should get state', () => {
    const state = {} as SysqueElectricalState;
    localStorageService.getStorage = jest.fn().mockReturnValue(state);

    const result = facade.getState();

    expect(result).toEqual(state);
  });
});
