import { ApplyIdReceiveController } from './apply-id-receive-controller';
import { ApplyConduitIdReturnCodes, ApplyEquipmentDeviceIdReturnCodes } from '../models/apply-id-return-codes';
import { BaseReceiveController } from './base-receive-controller';

describe('ApplyConduitIdReceiveController', () => {
  let controller: ApplyIdReceiveController;

  beforeEach(() => {
    controller = new ApplyIdReceiveController();
  });

  it('should call updateLocalStorage with the correct arguments for ApplyConduitIdReturnCodes', () => {
    jest.spyOn(BaseReceiveController, 'updateLocalStorage');
    controller.ApplyConduitIdResult(ApplyConduitIdReturnCodes.Success);
    expect(BaseReceiveController.updateLocalStorage).toHaveBeenCalledWith('applyIdResponse', JSON.stringify(ApplyConduitIdReturnCodes.Success));
  });

  it('should call updateLocalStorage with the correct arguments for ApplyEquipmentDeviceIdReturnCodes', () => {
    jest.spyOn(BaseReceiveController, 'updateLocalStorage');
    controller.ApplyEquipmentDeviceIdResult(ApplyEquipmentDeviceIdReturnCodes.Success);
    expect(BaseReceiveController.updateLocalStorage).toHaveBeenCalledWith('applyIdResponse', JSON.stringify(ApplyEquipmentDeviceIdReturnCodes.Success));
  });
  
});