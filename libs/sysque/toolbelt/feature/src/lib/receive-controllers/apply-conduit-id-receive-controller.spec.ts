import { ApplyConduitIdReceiveController } from './apply-conduit-id-receive-controller';
import { ApplyConduitIdReturnCodes } from '../models/apply-id-return-codes';

describe('ApplyConduitIdReceiveController', () => {
  let controller: ApplyConduitIdReceiveController;

  beforeEach(() => {
    controller = new ApplyConduitIdReceiveController();
  });

  it('should log ApplyConduitIdReturnCodes.Success when ApplyConduitIdResult is called with ApplyConduitIdReturnCodes.Success', () => {
    const consoleSpy = jest.spyOn(console, 'log');
    controller.ApplyConduitIdResult(ApplyConduitIdReturnCodes.Success);
    expect(consoleSpy).toHaveBeenCalledWith(ApplyConduitIdReturnCodes.Success);
  });
  
});