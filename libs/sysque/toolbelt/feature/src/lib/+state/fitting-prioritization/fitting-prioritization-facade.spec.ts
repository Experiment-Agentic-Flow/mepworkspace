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
import { FittingPrioritizationReturnCodes } from '../../models/fitting-prioritization-return-codes-types';
import { FittingPrioritization } from '../../../../../data-access/src/lib/domain/fitting-prioritization-types';

describe('FittingPrioritizationFacade', () => {
  let facade: FittingPrioritizationFacade;
  let backendService: BackendService;
  let localStorageService: LocalStorageService;

  backendService = {} as BackendService;
  backendService.messageHandler = {} as any;
  backendService.changeDialogHeight = jest.fn().mockReturnValue(of(true));
  backendService.onCloseWindow = jest.fn().mockReturnValue(of(true));

  localStorageService = {} as LocalStorageService;
  localStorageService.getStorage = jest.fn();
  localStorageService.updateDispatchLocalStorage = jest.fn();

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
    // Arrange
    const sendRequestAsyncSpy = jest.spyOn(backendService, 'onCloseWindow');

    backendService.messageHandler.sendRequestAsync = jest.fn().mockReturnValue(of(true));

    // Act
    facade.closeWindow();

    // Assert
    expect(sendRequestAsyncSpy).toHaveBeenCalled();
  });

  it('should resize window height', () => {
    // Arrange
    const height = 500;
    const sendRequestAsyncSpy = jest.spyOn(backendService, 'changeDialogHeight');

    // Act
    facade.resizeWindowHeight(height);

    // Assert
    expect(sendRequestAsyncSpy).toHaveBeenCalled();
  });

  it('should get state', () => {
    // Arrange
    const state = {} as SysqueElectricalState;

    localStorageService.getStorage = jest.fn().mockReturnValue(state);

    // Act
    const result = facade.getState();

    // Assert
    expect(result).toEqual(state);
  });

  it('should get systems', () => {
    // Arrange
    const systems: SystemInfo[] = [
      {
        name: 'systemName',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];

    jest.spyOn(backendService.messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve(systems));

    // Act
    const result = facade.getSystems();

    // Assert
    result.subscribe((x) => {
      expect(x).toEqual(systems);
    });
  });

  it('should get shapes', () => {
    // Arrange
    const shape: string = 'shape1';
    const systemName = 'systemName';

    jest.spyOn(backendService.messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve(shape));

    // Act
    facade.getMainShape(systemName).subscribe((result) => {
      // Assert
      expect(result).toEqual(shape);
    });
  });

  it('should get fitting types', () => {
    // Arrange
    const fittingTypes: string[] = ['fittingType1', 'fittingType2'];
    const systemName = 'systemName';
    const shape = 'shape';

    jest.spyOn(backendService.messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve(fittingTypes));

    // Act
    const result = facade.getFittingTypes(systemName, shape);

    // Assert
    result.subscribe((x) => {
      expect(x).toEqual(fittingTypes);
    });
  });

  it('should get all items by system and fitting type', () => {
    // Arrange
    const items: FittingPrioritization[] = [];
    const systemName = 'systemName';
    const fittingType = 'fittingType';

    jest.spyOn(backendService.messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve([]));

    // Act
    const result = facade.getItemsBySystemAndFittingType(systemName, fittingType);

    // Assert

    result.subscribe((x) => {
      expect(x).toEqual(items);
    });
  });

  it('should reorder items', () => {
    // Arrange
    const items: Item[] = [];
    const systemName = 'systemName';
    const shape = 'shape';

    jest
      .spyOn(backendService.messageHandler, 'sendRequestAsync')
      .mockReturnValue(Promise.resolve(FittingPrioritizationReturnCodes.Success));

    // Act
    facade.reorderFittings(items, systemName, shape).subscribe((result) => {
      // Assert
      expect(result).toEqual(FittingPrioritizationReturnCodes.Success);
    });
  });

  it('should update local storage', () => {
    // Arrange
    const key = 'key';
    const value = 'value';
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    // Act
    facade.updateLocalStorage(key, value);

    // Assert
    expect(spy).toHaveBeenCalledWith(key, value);
  });
});
