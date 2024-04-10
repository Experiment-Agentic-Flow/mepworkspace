/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, OnInit } from "@angular/core";
import { AlertType } from "../../../../../../../shared/ui/src/lib/enums/alert-types";
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN, IAddFamilyInformationFacade } from "../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface";

@Component({
    selector: 'field-fab-family-information',
    templateUrl: './field-fab-family-information.component.html',
    styleUrls: ['./field-fab-family-information.component.scss'],
  })
export class FieldFabFamilyInformation implements OnInit {
    alertType = AlertType.Warning;
    warningMessage = 'test message for add family information dialog';
    
    constructor(@Inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN) private addFamilyInformationFacade: IAddFamilyInformationFacade) {

    }
    ngOnInit(): void {
        this.addFamilyInformationFacade.showWindow();
    }

    

}