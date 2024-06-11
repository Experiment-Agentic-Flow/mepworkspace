/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { FittingPrioritizationFacade } from './fitting-prioritization-facade';
import { TestBed } from '@angular/core/testing';
import { BackendService, LocalStorageService } from '../../../../../utils/src';
import { of } from 'rxjs';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { SystemInfo } from '../../../../../data-access/src/lib/domain/system-info';
import { Item } from '../../../../../data-access/src/lib/domain/item';
import { FittingPrioritizationReturnCodes } from '../../models/fitting-prioritization-return-codes';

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

  it('should get systems', () => {
    const systems: SystemInfo[] = [];
    jest.spyOn(backendService.messageHandler, 'sendRequest').mockReturnValue(of(systems));

    const result = facade.getSystems();

    expect(result).toEqual(of(systems));
  });

  it('should get shapes', () => {
    const shapes: string[] = [];
    const systemName = 'systemName';
    jest.spyOn(backendService.messageHandler, 'sendRequest').mockReturnValue(of(shapes));

    const result = facade.getShapes(systemName);

    expect(result).toEqual(of(shapes));
  });

  it('should get fitting types', () => {
    const fittingTypes: string[] = [];
    const systemName = 'systemName';
    const shape = 'shape';
    jest.spyOn(backendService.messageHandler, 'sendRequest').mockReturnValue(of(fittingTypes));

    const result = facade.getFittyngTypes(systemName, shape);

    expect(result).toEqual(fittingTypes);
  });

  it('should get items', () => {
    const items: Item[] = [];
    const systemName = 'systemName';
    const shape = 'shape';
    const fittingType = 'fittingType';
    jest.spyOn(backendService.messageHandler, 'sendRequest').mockReturnValue(of(items));

    const result = facade.getItems(systemName, shape, fittingType);

    expect(result).toEqual(of(items));
  });
  
  it('should reorder items', () => {
    const items: Item[] = [];
    const systemName = 'systemName';
    const shape = 'shape';
    const fittingType = 'fittingType';
    jest.spyOn(backendService.messageHandler, 'sendRequest').mockReturnValue(FittingPrioritizationReturnCodes.Success);

    const result = facade.reorderFittings(items, systemName, shape, fittingType);

    expect(result).toEqual(FittingPrioritizationReturnCodes.Success);
  });
});
