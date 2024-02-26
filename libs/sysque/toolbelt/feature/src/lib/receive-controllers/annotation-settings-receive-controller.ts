import { AnnotationSettingsReturnCodes } from "../models/annotation-settings-codes";
import { BaseReceiveController } from "./base-receive-controller";

export class AnnotationSettingsReceiveController {
    
    public ApplyDataResult(response: AnnotationSettingsReturnCodes): void {
        BaseReceiveController.updateLocalStorage('applyDataResponse', JSON.stringify(response));
    }
}