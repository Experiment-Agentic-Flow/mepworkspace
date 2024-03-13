import { Component, Inject, OnInit } from "@angular/core";
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN } from "../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface";
import { IToolbeltFacade } from "../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface";
import { AlertType } from "../../../../../../shared/ui/src/lib/enums/alert-types";

@Component({
    selector: 'add-family-information',
    templateUrl: './add-family-information.component.html',
    styleUrls: ['./add-family-information.component.scss'],
  })
export class AddFamilyInformation implements OnInit {
    alertType = AlertType.Warning;
    warningMessage = 'test message for add family information dialog';    
    constructor(@Inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN) private addFamilyInformationFacade: IToolbeltFacade){

    }
    ngOnInit(): void {
        this.addFamilyInformationFacade.showWindow();
    }

    

}