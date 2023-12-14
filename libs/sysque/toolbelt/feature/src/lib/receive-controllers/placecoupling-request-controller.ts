import {  PlaceCouplingReturnCodes } from "../models/placecoupling-return-codes";
import { BaseReceiveController } from "./base-receive-controller";
export class PlaceCouplingReceiveController {

    public PlaceCouplingResult(response: PlaceCouplingReturnCodes): void {
        debugger;
        alert('PlaceCouplingResult');
        console.log('PlaceCouplingReturnCodes response', response);
        BaseReceiveController.updateLocalStorage('ConvertSystemResponse', JSON.stringify(response));
        
    }
}