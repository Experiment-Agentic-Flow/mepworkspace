import { ImportScheduleReturnCodes } from "../models/import-schedule-return-codes";
import { BaseReceiveController } from "./base-receive-controller";

export class ImportScheduleReceiveController{
    
    public ApplyImportScheduleResult(resultCode: ImportScheduleReturnCodes): void {    
        BaseReceiveController.updateLocalStorage('importScheduleResult', JSON.stringify(resultCode));
    }
}