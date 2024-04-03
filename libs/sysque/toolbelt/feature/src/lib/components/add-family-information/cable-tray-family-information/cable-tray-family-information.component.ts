/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, OnInit } from "@angular/core";
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN, IAddFamilyInformationFacade } from "../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface";
import { AlertType } from "../../../../../../../shared/ui/src/lib/enums/alert-types";
import { PropertiesListItemsVM } from "../../../../../../../shared/ui/src/lib/models/sysque-properties-list-vm";
import { SysqueSwitchButtonVM } from "libs/sysque/shared/ui/src/lib/models/sysque-switch-button-vm";
import { SysqueDropdownConnectorsVM } from "../../../../../../../shared/ui/src/lib/models/sysque-dropdown-connectors-vm";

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
    connectorsTitle: string;
    connectorsItems: SysqueDropdownConnectorsVM[] = [];
    instanceDescriptionLabel: string = '';
    instanceDescription: string = '';
    typeDescriptionLabel: string = '';
    typeDescription: string = '';
    projectDataButtonInfo: SysqueSwitchButtonVM;
    wallTypeButtonInfo: SysqueSwitchButtonVM;

    constructor(@Inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN) private addFamilyInformationFacade: IAddFamilyInformationFacade) {

    }
    ngOnInit(): void {
        //item properties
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

        //service type
        this.serviceTypeData = ['Service Type', 'Service Type 2', 'Service Type 3'];
        this.serviceTypeName = 'Service Type';

        //connectors
        this.connectorsTitle = 'Connectors';
        this.connectorsItems = [
            {
                label: 'C1',
                data: ['Female End1', 'Female End2', 'Plain End'],
            },
            {
                label: 'C2',
                data: ['Female End1', 'Female End2', 'Plain End'],
            },
            {
                label: 'C3',
                 data: ['Female End1', 'Female End2', 'Plain End'],
            },
            {
                label: 'C4',
                 data: ['Female1 End', 'Female End2', 'Plain End'],
            }
        ];

        //instance description
        this.instanceDescriptionLabel = 'Instance Description';
        this.instanceDescription = 'Text';

        //type description
        this.typeDescriptionLabel = 'Type Description';
        this.typeDescription = 'Text';

        //projectData
        this.projectDataButtonInfo = {
            title: 'Project Data',
            enabled: true,
            labelForEnabled: 'Enabled',
            labelForDisabled: 'Disabled',
            hasOptionButton: true
        };

        //wall type
        this.wallTypeButtonInfo = {
            title: 'Wall Type',
            enabled: true,
            labelForEnabled: 'On',
            labelForDisabled: 'Off',
            hasOptionButton: false
        };

        this.addFamilyInformationFacade.showWindow();
    }

}