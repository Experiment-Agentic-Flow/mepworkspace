/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, OnInit } from "@angular/core";
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN, IAddFamilyInformationFacade } from "../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface";
import { AlertType } from "../../../../../../../shared/ui/src/lib/enums/alert-types";
import { PropertiesListItemsVM } from "../../../../../../../shared/ui/src/lib/models/sysque-properties-list-vm";

@Component({
    selector: 'cable-tray-family-information',
    templateUrl: './cable-tray-family-information.component.html',
    styleUrls: ['./cable-tray-family-information.component.scss'],
})
export class CableTrayFamilyInformation implements OnInit {
    alertType = AlertType.Warning;
    warningMessage = 'test message for add family information dialog';
    propertiesListItems: PropertiesListItemsVM[] = [];
    serviceTypeName: string = '';
    serviceTypeData: string[] = [];
    constructor(@Inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN) private addFamilyInformationFacade: IAddFamilyInformationFacade) {

    }
    ngOnInit(): void {

        this.propertiesListItems = [
            {
                label: 'Item Type',
                value: 'Item',
                isEditable: false
            },
            {
                label: 'Manufacturer',
                value: 'Item',
                isEditable: false
            },
            {
                label: 'Id',
                value: 'Item',
                isEditable: false
            }];

        this.serviceTypeData = ['Service Type', 'Service Type 2', 'Service Type 3'];
        this.serviceTypeName = 'Service Type';
        this.addFamilyInformationFacade.showWindow();
    }



}