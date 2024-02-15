import { PanelCircuitDataReturnCodes } from "../models/panelcircuitdata-return-codes";
import { BaseReceiveController } from "./base-receive-controller";
export class ApplyPanelDataReceiveController {

    public ApplyPanelDataResult(response: PanelCircuitDataReturnCodes): void {
        console.log('ApplyPanelDataReceiveController response', response);
        BaseReceiveController.updateLocalStorage('applyPanelDataResponse', JSON.stringify(response));
        
    }
   
}