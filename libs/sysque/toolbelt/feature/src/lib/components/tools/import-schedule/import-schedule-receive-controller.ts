import { ImportScheduleReturnCodes } from "../../../models/import-schedule-return-codes";

export class ImportScheduleReceiveController{
    
    public ImportScheduleResult(resultCode: ImportScheduleReturnCodes): void {
        localStorage.setItem('importScheduleResult', '');       
        localStorage.setItem('importScheduleResult', JSON.stringify(resultCode));       
    }
}