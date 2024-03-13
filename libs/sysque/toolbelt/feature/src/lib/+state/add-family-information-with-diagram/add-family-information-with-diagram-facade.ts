import { Injectable } from "@angular/core";
import { BackendService } from "../../../../../utils/src/lib/sysque-backend/backend.service";
import { IAddFamilyInformationWithDiagramFacade } from "@hcworkspace/sysque/toolbelt/data-access";

@Injectable({providedIn:'root'})
export class AddFamilyInformationWithDiagramFacade implements IAddFamilyInformationWithDiagramFacade{

    constructor(private backendService:BackendService){

    }
    showWindow(): void {
        this.backendService.onShowWindow();
    }
    
}