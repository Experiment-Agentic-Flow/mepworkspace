/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ConvertOptionsFacade } from './convert-options-facade';
import { TestBed } from '@angular/core/testing';
import { BackendService, LocalStorageService } from '../../../../../utils/src';
import { GlobalConstants } from '../../constants/global-constants';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { ConvertSystemInfo } from '../../models/convert-system-info';
import { ConvertOptionState } from '../../models/convert-option-state';
import { ConvertOptionReturnCodes } from '../../models/place-coupling-return-codes';

describe('ConvertOptionsFacade', () => {
  let messageService: ReceiveMessageHandler;
  let facade: ConvertOptionsFacade;
  let backendService: BackendService;
  let localStorageService: LocalStorageService;

  backendService = {} as BackendService;
  backendService.messageHandler = {} as any;
  backendService.changeDialogHeight = jest.fn();

  localStorageService = {} as LocalStorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [ConvertOptionsFacade],
    });

    messageService = TestBed.inject(ReceiveMessageHandler);
    localStorageService = TestBed.inject(LocalStorageService);
    backendService = TestBed.inject(BackendService);
    facade = new ConvertOptionsFacade(backendService, localStorageService, messageService);
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  it('should call changeDialogSizes', () => {
    // Arrange
    const height = 50;
    const sendRequestSpy = jest.spyOn(backendService, 'changeDialogHeight');

    // Act
    facade.changeHeight(height);

    // Assert
    expect(sendRequestSpy).toHaveBeenCalled();
  });

  it('should call save data', () => {
    // Arrange
    const convertSystemInfo = new ConvertSystemInfo();
    backendService.messageHandler.sendRequestAsync = jest.fn().mockReturnValue(Promise.resolve());

    // Act
    facade.saveData(convertSystemInfo);

    // Assert
    expect(backendService.messageHandler.sendRequestAsync).toHaveBeenCalledWith(GlobalConstants.ApplyBtnClick, [
      convertSystemInfo,
    ]);
  });

  it('should call update retain value', () => {
    // Arrange
    const value = true;
    backendService.messageHandler.sendRequestAsync = jest.fn().mockReturnValue(Promise.resolve());

    // Act
    facade.updateRetainValue(value);

    // Assert
    expect(backendService.messageHandler.sendRequestAsync).toHaveBeenCalledWith(GlobalConstants.UpdateRetainValue, [
      value,
    ]);
  });

  it('should call update ignore value', () => {
    // Arrange
    const value = true;
    backendService.messageHandler.sendRequestAsync = jest.fn().mockReturnValue(Promise.resolve());

    // Act
    facade.updateIsIgnoreValue(value);

    // Assert
    expect(backendService.messageHandler.sendRequestAsync).toHaveBeenCalledWith(GlobalConstants.UpdateIsIgnoreValue, [
      value,
    ]);
  });

  it('should get initial data', () => {
    // Arrange
    const convertSystemInfo = new ConvertSystemInfo();
    backendService.messageHandler.sendRequestAsync = jest.fn().mockReturnValue(Promise.resolve(convertSystemInfo));

    // Act
    facade.getInitialData().subscribe((result) => {
      // Assert
      expect(result).toEqual(convertSystemInfo);
    });
  });

  it('should call close window', () => {
    // Arrange
    backendService.messageHandler.sendRequestAsync = jest.fn();

    // Act
    facade.closeWindow();

    // Assert
    expect(backendService.messageHandler.sendRequestAsync).toHaveBeenCalledWith(GlobalConstants.CloseBtnClick);
  });

  it('should validate selection', () => {
    // Arrange
    const convertOptionState = new ConvertOptionState();
    backendService.messageHandler.sendRequestAsync = jest
      .fn()
      .mockReturnValue(Promise.resolve(ConvertOptionReturnCodes.Success));

    // Act
    facade.validateSelection(convertOptionState).subscribe((result) => {
      // Assert
      expect(result).toEqual(ConvertOptionReturnCodes.Success);
    });
  });

  it('should call registerControllers of ReceiveMessageHandler when registerControllers is called', () => {
    // Arrange
    const spy = jest.spyOn(messageService, 'registerController');

    // Act
    facade.registerControllers();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should update local storage', () => {
    // Arrange
    const key = 'key';
    const value = 'value';

    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    facade.updateLocalStorage(key, value);

    // Assert
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(key, value);
  });

  it('should get local storage', () => {
    // Arrange
    const key = 'key';

    jest.spyOn(localStorageService, 'getStorage').mockReturnValue('value');

    // Act
    const result = facade.getLocalStorage(key);

    // Assert
    expect(result).toEqual('value');
  });

  it('should update the coupling alignment value', () => {
    // Arrange
    const spy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync');
    // Act
    facade.updateCouplingAlignment(true);

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.UpdateCouplingAlignmentValue, [true]);
  });
});
