import { ApplyEquipmentDeviceIdReturnCodes } from "../models/apply-id-return-codes";

export class ApplyEquipmentIdReceiveController{
     
    public ApplyEquipmentDeviceIdResult(response: ApplyEquipmentDeviceIdReturnCodes): void {
        console.log('ApplyEquipmentDeviceIdReturnCodes response', response);
        localStorage.setItem('applyEquipmentIdResponse', JSON.stringify(response));
    }
}