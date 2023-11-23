import { ApplyEquipmentIdReceiveController } from './apply-equipment-id-receive-controller';
import { ApplyEquipmentDeviceIdReturnCodes } from '../models/apply-id-return-codes';

describe('ApplyEquipmentIdReceiveController', () => {
  let controller: ApplyEquipmentIdReceiveController;

  beforeEach(() => {
    controller = new ApplyEquipmentIdReceiveController();
  });

  it('should log ApplyEquipmentDeviceIdReturnCodes.Success when ApplyEquipmentIdResult is called with ApplyEquipmentDeviceIdReturnCodes.Success', () => {
    const consoleSpy = jest.spyOn(console, 'log');
    controller.ApplyEquipmentDeviceIdResult(ApplyEquipmentDeviceIdReturnCodes.Success);
    expect(consoleSpy).toHaveBeenCalledWith(ApplyEquipmentDeviceIdReturnCodes.Success);
  });

});