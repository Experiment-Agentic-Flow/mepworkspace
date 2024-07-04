import { LocalStorageService } from "@hcworkspace/sysque/toolbelt/utils";
import { ConvertOptionReturnCodes } from "../models/place-coupling-return-codes";
import { GlobalConstants } from "../constants/global-constants";

export class PlaceCouplingReceiveController {

    constructor(private localStorageService: LocalStorageService) {

    }
    public PlaceCouplingResult(response: ConvertOptionReturnCodes): void {
        debugger;
        console.log('ConvertOptionReturnCodes response', response);
        this.localStorageService.updateStorage(GlobalConstants.PLACECOUPLING_RESPONSE, response);

    }

    public ConvertOptionResult(response: ConvertOptionReturnCodes): void {
        console.log('ConvertOptionReturnCodes response', response);
        this.localStorageService.updateStorage(GlobalConstants.CONVERTSYSTEM_RESPONSE, response);

    }
}