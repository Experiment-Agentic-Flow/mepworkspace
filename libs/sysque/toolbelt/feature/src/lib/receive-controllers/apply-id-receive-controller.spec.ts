import { ApplyIdReceiveController } from './apply-id-receive-controller';
import { ApplyConduitIdReturnCodes, ApplyEquipmentDeviceIdReturnCodes } from '../models/apply-id-return-codes';
import { LocalStorageService } from '../../../../utils/src/lib/local-storage/local-storage.service';

describe('ApplyConduitIdReceiveController', () => {
  let controller: ApplyIdReceiveController;
  let mockLocalStorageService: LocalStorageService = <LocalStorageService>(<unknown>{
    updateDispatchLocalStorage: jest.fn(),
  });

  beforeEach(() => {
    controller = new ApplyIdReceiveController(mockLocalStorageService);
  });

  it('should call updateLocalStorage with the correct arguments for ApplyConduitIdReturnCodes', () => {
    jest.spyOn(mockLocalStorageService, 'updateDispatchLocalStorage');
    controller.ApplyConduitIdResult(ApplyConduitIdReturnCodes.Success);
    expect(mockLocalStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith(
      'applyIdResponse',
      JSON.stringify(ApplyConduitIdReturnCodes.Success)
    );
  });

  it('should call updateLocalStorage with the correct arguments for ApplyEquipmentDeviceIdReturnCodes', () => {
    jest.spyOn(mockLocalStorageService, 'updateDispatchLocalStorage');
    controller.ApplyEquipmentDeviceIdResult(ApplyEquipmentDeviceIdReturnCodes.Success);
    expect(mockLocalStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith(
      'applyIdResponse',
      JSON.stringify(ApplyEquipmentDeviceIdReturnCodes.Success)
    );
  });
});
