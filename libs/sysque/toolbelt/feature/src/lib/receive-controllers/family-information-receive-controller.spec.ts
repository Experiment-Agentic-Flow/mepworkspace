/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AddFamilyInformationReturnCodes } from '../models/family-information-model';
import { FamilyInformationReceiveController } from './family-information-receive-controller';
import { LocalStorageService } from '../../../../utils/src/lib/local-storage/local-storage.service';
import { DeviceEquipmentDetailsReturnCodes } from '../models/device-equipment-details-return-codes';
import { GlobalConstants } from '../constants/global-constants';

describe('FamilyInformationReceiveController', () => {
  let controller: FamilyInformationReceiveController;
  let mockLocalStorageService: LocalStorageService = <LocalStorageService>(<unknown>{
    updateDispatchLocalStorage: jest.fn(),
  });

  beforeEach(() => {
    controller = new FamilyInformationReceiveController(mockLocalStorageService);
  });

  it('should create', () => {
    expect(controller).toBeTruthy();
  });

  it('should call updateLocalStorage with the correct arguments for FamilyInformationSaveResult', () => {
    const response = AddFamilyInformationReturnCodes.Success;
    jest.spyOn(mockLocalStorageService, 'updateDispatchLocalStorage');
    controller.FamilyInformationSaveResult(response);
    expect(mockLocalStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith('familyInformationSaveResponse', 0);
  });

  it('should call updateLocalStorage with the correct arguments for ApplyDataResult', () => {
    const response = DeviceEquipmentDetailsReturnCodes.Success;
    jest.spyOn(mockLocalStorageService, 'updateDispatchLocalStorage');
    controller.ApplyDataResult(response);
    expect(mockLocalStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith(
      GlobalConstants.DeviceEquipmentDetailsApplyDataResponse,
      '0'
    );
  });
});
