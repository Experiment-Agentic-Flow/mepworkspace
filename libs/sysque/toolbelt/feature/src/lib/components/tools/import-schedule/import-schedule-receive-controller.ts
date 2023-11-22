import { ReceiveController } from "@hcworkspace/teklamep/shared/utils/user-config";
import { ImportScheduleReturnCodes } from "../../../models/import-schedule-return-codes";

export class ImportScheduleReceiveController extends ReceiveController{
    public initialize(): void {}

    public ImportScheduleResult(resultCode: ImportScheduleReturnCodes): void {
        console.log(resultCode);
    }
}