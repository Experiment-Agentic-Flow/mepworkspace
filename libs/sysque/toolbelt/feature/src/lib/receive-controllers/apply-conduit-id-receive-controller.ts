import { ApplyConduitIdReturnCodes, ApplyEquipmentDeviceIdReturnCodes } from "../models/apply-id-return-codes";
export class ApplyConduitIdReceiveController {

    public ApplyConduitIdResult(response: ApplyConduitIdReturnCodes): void {
        console.log('ApplyConduitIdReceiveController response', response);
        this.updateLocalStorage('applyIdResponse', JSON.stringify(response));
        
    }

    public ApplyEquipmentDeviceIdResult(response: ApplyEquipmentDeviceIdReturnCodes): void {
        console.log('ApplyEquipmentDeviceIdReturnCodes response', response);
        this.updateLocalStorage('applyEquipmentIdResponse', JSON.stringify(response));
    }

     updateLocalStorage(key, newValue) {
        const oldValue = localStorage.getItem(key);
        localStorage.setItem(key, newValue);
      
        const storageEvent = new StorageEvent('storage', {
          key: key,
          oldValue: oldValue,
          newValue: newValue
        });
      
        window.dispatchEvent(storageEvent);
      }
}