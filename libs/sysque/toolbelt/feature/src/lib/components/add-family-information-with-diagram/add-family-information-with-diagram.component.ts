import { Component, Inject, OnInit } from "@angular/core";

import { ADD_FAMILY_INFORMATION_WITH_DIAGRAM_FACADE_TOKEN } from "../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-with-diagram-interface";
import { IToolbeltFacade } from "../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface";
import { AlertType } from "../../../../../../shared/ui/src/lib/enums/alert-types";

@Component({
    selector: 'add-family-information-with-diagram',
    templateUrl: './add-family-information-with-diagram.component.html',
    styleUrls: ['./add-family-information-with-diagram.component.scss'],
  })
export class AddFamilyInformationWithDiagram implements OnInit {
    alertType = AlertType.Warning;
    warningMessage = 'test message for add family information dialog';
    
    constructor(@Inject(ADD_FAMILY_INFORMATION_WITH_DIAGRAM_FACADE_TOKEN) private addFamilyInformationWithDiagramFacade: IToolbeltFacade){

    }
    ngOnInit(): void {
        this.addFamilyInformationWithDiagramFacade.showWindow();
    }

    

}