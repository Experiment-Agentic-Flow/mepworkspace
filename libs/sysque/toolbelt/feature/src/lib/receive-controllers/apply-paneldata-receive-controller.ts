import { LocalStorageService } from "@hcworkspace/sysque/toolbelt/utils";
import { PanelCircuitDataReturnCodes } from "../models/panelcircuitdata-return-codes";
export class ApplyPanelDataReceiveController {
    public ApplyPanelDataResult(response: PanelCircuitDataReturnCodes): void {
        let localStorageService: LocalStorageService;
        localStorageService.updateDispatchLocalStorage('applyPanelDataResponse', JSON.stringify(response));   
    }
}