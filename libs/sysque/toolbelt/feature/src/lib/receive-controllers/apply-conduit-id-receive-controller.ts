import { ApplyConduitIdReturnCodes } from "../models/apply-id-return-codes";

export class ApplyConduitIdReceiveController{
     
    public ApplyConduitIdResult(response: ApplyConduitIdReturnCodes): void {
        console.log(response);
    }
}