/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, Injectable, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN, IAddFamilyInformationFacade } from "../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface";
import { AlertType } from "../../../../../../../shared/ui/src/lib/enums/alert-types";
import { PropertiesListItemsVM } from "../../../../../../../shared/ui/src/lib/models/sysque-properties-list-vm";
import { SysqueSwitchButtonVM } from "libs/sysque/shared/ui/src/lib/models/sysque-switch-button-vm";
import { SysqueDropdownConnectorsVM } from "../../../../../../../shared/ui/src/lib/models/sysque-dropdown-connectors-vm";
import { SysqueSizeRangeItemsVM, SysqueSizeRangeVM } from "../../../../../../../shared/ui/src/lib/models/sysque-size-range-vm";
import { SysqueDatagridSizeRangeComponent } from "libs/sysque/shared/ui/src/lib/components/sysque-datagrid-size-range/sysque-datagrid-size-range.component";
import { AddFamilyInformationData, AddFamilyInformationReturnCodes, FamilyInformationItem } from "../../../models/family-information-model";
import { GlobalConstants } from "../../../constants/global-constants";
import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";
import { SysqueNumberBoxVM } from "libs/sysque/shared/ui/src/lib/models/sysque-number-box-vm";

@Component({
    selector: 'cable-tray-family-information',
    templateUrl: './cable-tray-family-information.component.html',
    styleUrls: ['./cable-tray-family-information.component.scss'],
})
export class CableTrayFamilyInformation implements OnInit {
    @ViewChild('sizeGrid') sizeGrid: SysqueDatagridSizeRangeComponent;
    public alertType = AlertType.Warning;
    public warningMessage = 'test message for add family information dialog';
    public title: string = '';
    public image: string = '';
    public propertiesListItems: PropertiesListItemsVM[] = [];
    public isLengthVisible: boolean = false;
    public lengthSpinButtons: boolean = true;
    public lengthItems: SysqueNumberBoxVM[] = [];
    public isServiceTypeVisible: boolean = true;
    public serviceTypeName: string = '';
    public serviceTypeData: string[] = [];
    public serviceTypePlaceholder: string = 'Service Type';
    public angleSpinButtons: boolean = true;
    public isAngleVisible: boolean = false;
    public angleItems: SysqueNumberBoxVM[] = [];
    public areConnectorsVisible: boolean = true;
    public connectorsTitle: string;
    public connectorsItems: SysqueDropdownConnectorsVM[] = [];
    public isSupportDisciplineVisible: boolean = false;
    public supportDisciplineLabel: string;
    public supportDiscipline: string;
    public instanceDescriptionLabel: string = '';
    public instanceDescription: string = '';
    public typeDescriptionLabel: string = '';
    public typeDescription: string = '';
    public projectDataButtonInfo: SysqueSwitchButtonVM;
    public isHangerVisible: boolean = true;
    public hangerButtonInfo: SysqueSwitchButtonVM;
    public isWallTypeVisible: boolean = false;
    public wallTypeButtonInfo: SysqueSwitchButtonVM;
    public dataGrid: SysqueSizeRangeVM;

    public selectedSizeRangeData: SysqueSizeRangeItemsVM[] = [];

    private item: Item;

    constructor(@Inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN) private addFamilyInformationFacade: IAddFamilyInformationFacade) {

    }
  
    public ngOnInit(): void {
        this.item = this.addFamilyInformationFacade.getFamilyInformationItem();
        const response = this.addFamilyInformationFacade.getFamilyInformationResponse();
        this.setFamilyInformationData(response.Data, this.item);
        this.handleMessages(response);
        this.initData();
        this.addFamilyInformationFacade.showWindow();
    }

    public onHangerSwitchClicked(button: SysqueSwitchButtonVM) {
        if (button.enabled) {
            this.isSupportDisciplineVisible = true;
        } else {
            this.areConnectorsVisible = false;
        }
    }

    public doneClick() {
    }

    //#region data initialization 
    private initData(): void {
        this.titleInit();
        this.imageInit();
        this.propertiesInit();
        this.lengthInit();
        this.serviceTypeInit();
        this.angleInit();
        this.connectorsInit();
        this.supportDisciplineInit();
        this.instanceDescriptionInit();
        this.typeDescriptionInit();
        this.projectDataInit();
        this.wallTypeInit();
        this.hangerInit();
        this.sizeRangeInit();
    }

    private titleInit(): void {
        this.title = this.item.name;
    }

    private imageInit(): void {
        this.image = 'data:image/png;base64,' + this.item.image;
    }

    private propertiesInit(): void {
        this.propertiesListItems = [
            {
                label: GlobalConstants.ITEM_TYPE_LABEL,
                value: this.item.partType,
                isEditable: !this.item.isFromEdit
            },
            {
                label: GlobalConstants.MANUFACTURER_LABEL,
                value: this.item.manufacturer,
                isEditable: false
            },
            {
                label: GlobalConstants.ID_LABEL,
                value: this.item.id,
                isEditable: false
            }];
    }

    private lengthInit(): void {
        this.isLengthVisible = this.isElectricalTypeItems();
        this.lengthItems = [
            {
                label: GlobalConstants.LENGTH_LABEL,
                value: Number(this.item.length),
                isMetric: this.isMetric(),
                height: "30",
                width: "124"
            }
        ];
    }

    private serviceTypeInit(): void {
        this.serviceTypeName = GlobalConstants.SERVICE_TYPE_LABEL;
        this.isServiceTypeVisible = this.isElectricalTypeItems();
        this.serviceTypeData = this.item.serviceTypes?.map(x => x.ServiceName);
        this.serviceTypePlaceholder = this.item.serviceTypes?.length > 0 ? this.item.serviceTypes[0].ServiceName : '';
    }

    private angleInit(): void {
        this.isAngleVisible = this.isAddDefaultItem() &&
            !(this.item.fittingType.includes(GlobalConstants.UNION) || this.item.fittingType.includes(GlobalConstants.TRANSITION) || this.item.fittingType.includes(GlobalConstants.NORMAL) ||
                (this.item.fittingType.includes(GlobalConstants.MULTI_PORT) && this.item.angle == '')
            );
        this.angleItems = [
            {
                label: GlobalConstants.MAX_BEND_ANGLE_LABEL,
                value: Number(this.item.angle),
                isAngle: true,
                height: "30",
                width: "124"
            }
        ];
    }

    private connectorsInit(): void {
        this.connectorsTitle = GlobalConstants.CONNECTORS_LABEL;
        const connectors = this.addFamilyInformationFacade.getCableTrayConnectors();
        const connectorsCount = this.item.connectorCount;
        this.areConnectorsVisible = connectorsCount > 0;
        for (let i = 0; i < connectorsCount; i++) {
            this.connectorsItems.push({ label: `C${i + 1}`, data: connectors.map(x => x.connector) });
        }
    }

    private supportDisciplineInit(): void {
        this.supportDisciplineLabel = GlobalConstants.SUPPORT_DISCIPLINE_LABEL;
        this.supportDiscipline = this.item.supportDiscipline;
    }

    private instanceDescriptionInit(): void {
        this.instanceDescriptionLabel = GlobalConstants.INSTANCE_DESCRIPTION_LABEL;
        this.instanceDescription = this.item.descriptionInstance;
    }

    private typeDescriptionInit(): void {
        this.typeDescriptionLabel = GlobalConstants.TYPE_DESCRIPTION_LABEL;
        this.typeDescription = this.item.descriptionType;
    }

    private projectDataInit(): void {
        this.projectDataButtonInfo = {
            title: GlobalConstants.PROJECT_DATA_LABEL,
            enabled: true,
            labelForEnabled: GlobalConstants.ENABLED,
            labelForDisabled: GlobalConstants.DISABLED,
            hasOptionButton: true
        };
    }

    private wallTypeInit(): void {
        this.isWallTypeVisible = this.isElectricalTypeItems() || (this.isAddDefaultItem() && this.item.isWall);
        this.wallTypeButtonInfo = {
            title: GlobalConstants.WALL_TYPE_LABEL,
            enabled: this.item.isWall,
            labelForEnabled: GlobalConstants.ON,
            labelForDisabled: GlobalConstants.OFF,
            hasOptionButton: false
        };
    }

    private sizeRangeInit(): void {
        this.dataGrid = new SysqueSizeRangeVM();
        this.dataGrid.title = GlobalConstants.SIZE_RANGE_LABEL;
        this.dataGrid.sizeRangeItems = this.addFamilyInformationFacade.convertCableTrayStringToSysqueSizeRangeVM(this.item.sizeRange);
    }

    private hangerInit(): void {
        this.isHangerVisible = (this.item.itemPath.includes(GlobalConstants.IMPERIAL_HANGERS) || this.item.itemPath.includes(GlobalConstants.METRIC_HANGERS))
            && this.item.isHanger === GlobalConstants.TRUE;
        this.hangerButtonInfo = {
            title: GlobalConstants.HANGER_LABEL,
            enabled: this.item.isHanger === GlobalConstants.TRUE,
            labelForEnabled: GlobalConstants.YES,
            labelForDisabled: GlobalConstants.NO,
            hasOptionButton: false
        };
    }

    private handleMessages(response: FamilyInformationItem) {
        if (response.ReturnCode == AddFamilyInformationReturnCodes.Success || response.ReturnCode == AddFamilyInformationReturnCodes.NoMessage) {
            //this.hideAlert();
            this.showAlert("Test message for add family information dialog", AlertType.Success);
        } else if (response.ReturnCode == AddFamilyInformationReturnCodes.InvalidFamilies) {
            this.showAlert(GlobalConstants.PLEASE_UPDATE_FAMILIES_AND_TRY_AGAIN, AlertType.Warning);
        }
    }

    //#endregion 

    //#region alert
    private showAlert(message: string, alertType: AlertType) {
        this.warningMessage = message;
        this.alertType = alertType;
    }

    private hideAlert() {
        this.warningMessage = '';
    }

    //#endregion

    private isElectricalTypeItems(): boolean {
        return this.item.itemType === GlobalConstants.ELECTRICAL_TYPE_ITEMS;
    }

    private isAddDefaultItem(): boolean {
        return this.item.itemType === GlobalConstants.ADD_DEFAULT_ITEM;
    }

    private isMetric(): boolean {
        return this.item.unit === GlobalConstants.METRIC;
    }

    private setFamilyInformationData(data: AddFamilyInformationData, item: Item): void {
        item.serviceTypes = data.ServiceTypes;
        item.electricalType = data.ElectricalType;
        item.isClearence = data.IsClearance;
        item.partType = data.PartType;
        if (this.isAddDefaultItem()) {
            item.fittingType = data.FittingType;
        }
        item.angle = data.Angle;
        item.isWall = data.IsWall;
        item.bendType = data.BendType;
        item.connectorCount = data.ConnectorCount;
        item.serviceTypeColor = data.ServiceTypeColor;
        item.lineWeight = data.LineWeight;
        item.linePattern = data.LinePattern;
        item.length = data.Length;
    }

}