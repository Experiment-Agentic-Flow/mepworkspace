import { LocalStorageService } from "@hcworkspace/sysque/toolbelt/utils";
import {  PlaceCouplingReturnCodes } from "../models/placecoupling-return-codes";
import { BaseReceiveController } from "./base-receive-controller";
export class PlaceCouplingReceiveController {

    constructor(private localStorageService :LocalStorageService ) {

    }
    public PlaceCouplingResult(response: PlaceCouplingReturnCodes): void {
        debugger;
     
               console.log('PlaceCouplingReturnCodes response', response);
        this.localStorageService.updateStorage('ConvertSystemResponse', JSON.stringify(response));
        
    }
}