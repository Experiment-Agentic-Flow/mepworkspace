/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, OnInit, ViewChild } from "@angular/core";
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN, IAddFamilyInformationFacade } from "../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface";
import { AlertType } from "../../../../../../../shared/ui/src/lib/enums/alert-types";
import { PropertiesListItemsVM } from "../../../../../../../shared/ui/src/lib/models/sysque-properties-list-vm";
import { SysqueSwitchButtonVM } from "libs/sysque/shared/ui/src/lib/models/sysque-switch-button-vm";
import { SysqueDropdownConnectorsVM } from "../../../../../../../shared/ui/src/lib/models/sysque-dropdown-connectors-vm";
import { SysqueSizeRangeItemsVM, SysqueSizeRangeVM } from "../../../../../../../shared/ui/src/lib/models/sysque-size-range-vm";
import { SysqueDatagridSizeRangeComponent } from "libs/sysque/shared/ui/src/lib/components/sysque-datagrid-size-range/sysque-datagrid-size-range.component";


@Component({
    selector: 'cable-tray-family-information',
    templateUrl: './cable-tray-family-information.component.html',
    styleUrls: ['./cable-tray-family-information.component.scss'],
})
export class CableTrayFamilyInformation implements OnInit {
    @ViewChild('sizeGrid') sizeGrid: SysqueDatagridSizeRangeComponent;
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
    dataGrid: SysqueSizeRangeVM;

    selectedSizeRangeData: SysqueSizeRangeItemsVM[] = [];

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

        //size range
        this.dataGrid = new SysqueSizeRangeVM();
        this.dataGrid.title = 'Size Range';
        this.dataGrid.sizeRangeItems =  this.addFamilyInformationFacade.convertCableTrayStringToSysqueSizeRangeVM("6x4x6x4x6x4x6x4,6x5x6x5x6x5x6x5,6x6x6x6x6x6x6x6,6x7x6x7x6x7x6x7,9x4x9x4x9x4x9x4,9x5x9x5x9x5x9x5,9x6x9x6x9x6x9x6,9x7x9x7x9x7x9x7,12x4x12x4x12x4x12x4,12x5x12x5x12x5x12x5,12x6x12x6x12x6x12x6,12x7x12x7x12x7x12x7,18x4x18x4x18x4x18x4,18x5x18x5x18x5x18x5,18x6x18x6x18x6x18x6,18x7x18x7x18x7x18x7,24x4x24x4x24x4x24x4,24x5x24x5x24x5x24x5,24x6x24x6x24x6x24x6,24x7x24x7x24x7x24x7,30x4x30x4x30x4x30x4,30x5x30x5x30x5x30x5,30x6x30x6x30x6x30x6,30x7x30x7x30x7x30x7,36x4x36x4x36x4x36x4,36x5x36x5x36x5x36x5,36x6x36x6x36x6x36x6,36x7x36x7x36x7x36x7,42x4x42x4x42x4x42x4,42x5x42x5x42x5x42x5,42x6x42x6x42x6x42x6,42x7x42x7x42x7x42x7");
        this.addFamilyInformationFacade.showWindow();
    }

    //TODO: it will be implemented in the next task related to cable tray family information
    doneClick(){
        console.log('selectedSizeRangeData:', this.addFamilyInformationFacade.convertCableTraySysqueSizeRangeVMToString(this.sizeGrid.selectedItem));
    }

}