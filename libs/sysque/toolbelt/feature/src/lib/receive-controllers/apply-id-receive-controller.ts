import { ApplyConduitIdReturnCodes, ApplyEquipmentDeviceIdReturnCodes } from "../models/apply-id-return-codes";
import { BaseReceiveController } from "./base-receive-controller";
export class ApplyIdReceiveController {

    public ApplyConduitIdResult(response: ApplyConduitIdReturnCodes): void {
        console.log('ApplyIdReceiveController response', response);
        BaseReceiveController.updateLocalStorage('applyIdResponse', JSON.stringify(response));
        
    }

    public ApplyEquipmentDeviceIdResult(response: ApplyEquipmentDeviceIdReturnCodes): void {
        console.log('ApplyIdReceiveController response', response);
        BaseReceiveController.updateLocalStorage('applyIdResponse', JSON.stringify(response));
    }
    
}