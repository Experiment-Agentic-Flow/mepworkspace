import { LocalStorageService } from "@hcworkspace/sysque/toolbelt/utils";
import {  ConvertOptionReturnCodes } from "../models/placecoupling-return-codes";

export class PlaceCouplingReceiveController {

    constructor(private localStorageService :LocalStorageService ) {

    }
    public PlaceCouplingResult(response: ConvertOptionReturnCodes): void {
        debugger;
     
               console.log('ConvertOptionReturnCodes response', response);
        this.localStorageService.updateStorage('PlaceCouplingResponse', JSON.stringify(response));
        
    }

    public ConvertOptionResult(response: ConvertOptionReturnCodes): void {
        debugger;
     
               console.log('ConvertOptionReturnCodes response', response);
        this.localStorageService.updateStorage('ConvertSystemResponse', JSON.stringify(response));
        
    }
}