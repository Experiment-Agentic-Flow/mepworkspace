import { LocalStorageService } from "@hcworkspace/sysque/toolbelt/utils";
import { AnnotationSettingsReturnCodes } from "../models/annotation-settings-codes";

export class AnnotationSettingsReceiveController {
    constructor(private localStorageService: LocalStorageService) {}
    
    public ApplyDataResult(response: AnnotationSettingsReturnCodes): void {
        this.localStorageService.updateDispatchLocalStorage('applyDataResponse', JSON.stringify(response));
    }
}