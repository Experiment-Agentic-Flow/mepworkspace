import { ISystemManagerFacade } from "@hcworkspace/sysque/toolbelt/data-access";
import { Injectable } from "@angular/core";
import { BackendService } from "../../../../../utils/src/lib/sysque-backend/backend.service";

@Injectable({providedIn:'root'})
export class SystemManagerFacade implements ISystemManagerFacade{

    constructor(private backendService:BackendService){

    }
    showWindow(): void {
        this.backendService.onShowWindow();
    }
    
}