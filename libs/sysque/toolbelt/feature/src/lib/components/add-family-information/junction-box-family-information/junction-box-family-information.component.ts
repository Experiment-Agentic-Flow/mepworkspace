/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, OnDestroy, OnInit } from "@angular/core";
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN, IAddFamilyInformationFacade } from "../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface";
import { AlertType } from "../../../../../../../shared/ui/src/lib/enums/alert-types";
import { PropertiesListItemsVM } from "../../../../../../../shared/ui/src/lib/models/sysque-properties-list-vm";
import { SysqueSwitchButtonVM } from "libs/sysque/shared/ui/src/lib/models/sysque-switch-button-vm";
import { SysqueDropdownConnectorsVM } from "../../../../../../../shared/ui/src/lib/models/sysque-dropdown-connectors-vm";
import { AddFamilyInformationData, AddFamilyInformationReturnCodes, FamilyInformationItem } from "../../../models/family-information-model";
import { GlobalConstants } from "../../../constants/global-constants";
import { SysqueNumberBoxVM } from "libs/sysque/shared/ui/src/lib/models/sysque-number-box-vm";
import { IFamilyInformationItem } from "../add-family-information-types";
import { Subject, takeUntil } from "rxjs";

@Component({
  selector: 'sysque-junction-box-family-information',
  templateUrl: './junction-box-family-information.component.html',
  styleUrl: './junction-box-family-information.component.scss',
})
export class JunctionBoxFamilyInformation implements OnInit, OnDestroy {
  public alertType = AlertType.Warning;
  public warningMessage = '';
  public title: string = '';
  public image: string = '';
  public propertiesListItems: PropertiesListItemsVM[] = [];
  public isadditionalWireLengthVisible: boolean = true;
  public additionalWireLengthSpinButtons: boolean = true;
  public additionalWireLengthItems: SysqueNumberBoxVM[] = [];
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
  public item: IFamilyInformationItem;
  private alertHeight = 885;
  private withoutAlertHeight = 815;
  public isProjectDataBtnDisabled: boolean = false;

  private readonly closed$ = new Subject<void>();

  constructor(@Inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN) private addFamilyInformationFacade: IAddFamilyInformationFacade) { }

  public ngOnInit(): void {
    this.addFamilyInformationFacade.registerControllers();
    this.item = this.addFamilyInformationFacade.getFamilyInformationItem();
    const response = this.addFamilyInformationFacade.getFamilyInformationResponse();
    this.addFamilyInformationFacade.updateLocalStorage(GlobalConstants.PROJECT_PARAMS, []);
    this.setFamilyInformationData(response.Data, this.item);
    this.handleMessages(response);
    this.initData();
  }

  public ngOnDestroy(): void {
    this.closed$.next();
    this.closed$.complete();
  }

  //#region data initialization 
  private initData(): void {
    this.titleInit();
    this.imageInit();
    this.propertiesInit();
    this.addtionalWireLengthInit();
    this.connectorsInit();
    this.instanceDescriptionInit();
    this.typeDescriptionInit();
    this.projectDataInit();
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
        value: this.item.fittingType,
        isEditable: false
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

  private addtionalWireLengthInit(): void {
    this.additionalWireLengthItems = [
      {
        label: GlobalConstants.ADDED_WIRE_LENGTH_LABEL,
        value: Number(this.item.addedWireLength),
        isMetric: this.isMetric(),
        height: "30",
        width: "122"
      }
    ]
  }

  private connectorsInit(): void {
    const itemConnectors = this.item.connectors;
    if (!itemConnectors) {
      return;
    }
    this.connectorsTitle = '';
    const selectedConnectors = itemConnectors?.split(' x ').map(x => x.trim());
    const connectors = this.addFamilyInformationFacade.getJunctionBoxConnectors();
    const connectorsCount = this.item.connectorCount;
    for (let i = 0; i < connectorsCount; i++) {
      this.connectorsItems.push({ label: '', data: connectors.map(x => x.connector), selectedValue: connectors?.find(x => x.connector === selectedConnectors[i])?.connector });
    }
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
      enabled: Array.isArray(this.item.parameters) && this.item.parameters.length > 0,
      labelForEnabled: GlobalConstants.ENABLED,
      labelForDisabled: GlobalConstants.DISABLED,
      hasOptionButton: true
    };
  }

  //#endregion

  private handleMessages(response: FamilyInformationItem): void {
    if (response.ReturnCode == AddFamilyInformationReturnCodes.Success || response.ReturnCode == AddFamilyInformationReturnCodes.NoMessage) {
      this.hideAlert();
    } else if (response.ReturnCode == AddFamilyInformationReturnCodes.InvalidFamilies) {
      this.showAlert(GlobalConstants.PLEASE_UPDATE_FAMILIES_AND_TRY_AGAIN, AlertType.Warning);
    }
  }

  public onPropertiesValueChanged($event: { value: string, label: string }): void {
    switch ($event.label) {
      case GlobalConstants.ITEM_TYPE_LABEL:
        this.item.partType = $event.value;
        break;
      case GlobalConstants.MANUFACTURER_LABEL:
        this.item.manufacturer = $event.value.toString();
        break;
      case GlobalConstants.ID_LABEL:
        this.item.id = $event.value.toString();
        break;
    }
  }

  public onadditionalWireLengthValueChanged($event: { value: string, label: string }): void {
    this.item.addedWireLength = $event.value;
  }

  public onInstanceDescriptionValueChanged($event: string): void {
    this.item.descriptionInstance = $event;
  }

  public onTypeDescriptionValueChanged($event: string): void {
    this.item.descriptionType = $event;
  }

  public onConnectorValueChanged($event: { value: string, label: string, index: number }): void {
    const selectedConnectors = this.item.connectors.split(' x ').map(x => x.trim());
    selectedConnectors[$event.index] = $event.value;
    this.item.connectors = selectedConnectors.join(' x ');
  }

  public doneClick(): void {
    this.getModifiedProjectParameters();
    //dispatch saveJunctionBoxFamilyInformationInXml - call the backend to save the information in the xml file
    this.addFamilyInformationFacade.saveJunctionBoxFamilyInformationInXml(this.item);

    //receive the response - the return code for saving in xml file
    this.addFamilyInformationFacade.getJunctionBoxFamilyInformationSaveResponse().pipe(takeUntil(this.closed$)).subscribe(response => {
      if (response == AddFamilyInformationReturnCodes.Success) {
        this.addFamilyInformationFacade.sendClosePopupAction();
      } else if (response == AddFamilyInformationReturnCodes.InvalidFamilies) {
        this.showAlert(GlobalConstants.PLEASE_UPDATE_FAMILIES_AND_TRY_AGAIN, AlertType.Warning);
      } else if (response == AddFamilyInformationReturnCodes.IdError) {
        this.showAlert(GlobalConstants.PLEASE_ENTER_ID_FIELD, AlertType.Warning);
      } else if (response == AddFamilyInformationReturnCodes.FamilyAlreadyAddedInSystem) {
        this.showAlert(GlobalConstants.THIS_FAMILY_IS_ALREADY_ADDED_IN_SYSTEM, AlertType.Warning);
      }
    });
    this.addFamilyInformationFacade.updateItem(this.item);
  }

  public onProjectDataButtonClicked(): void {
    this.addFamilyInformationFacade.onClickedToOpenProjectData();
  }

  public onProjectDataSwitchClicked(button: SysqueSwitchButtonVM): void {
    this.isProjectDataBtnDisabled = button.enabled;
  }

  //#region alert
  private showAlert(message: string, alertType: AlertType): void {
    this.addFamilyInformationFacade.windowResize(this.alertHeight);
    this.warningMessage = message;
    this.alertType = alertType;
  }

  private hideAlert(): void {
    this.addFamilyInformationFacade.windowResize(this.withoutAlertHeight);
    this.warningMessage = '';
  }

  public onAlertCloseButtonClick(): void {
    this.addFamilyInformationFacade.windowResize(this.withoutAlertHeight);
    this.warningMessage = ''
  }

  //#endregion

  private isMetric(): boolean {
    return this.item.unit === GlobalConstants.METRIC;
  }

  private setFamilyInformationData(data: AddFamilyInformationData, item: IFamilyInformationItem): void {
    item.partType = data.PartType;
    item.fittingType = data.FittingType;
    item.isClearence = data.IsClearance;
    if (data.Angle != null && data.Angle != undefined) {
      item.angle = data.Angle;
    }
    item.connectorCount = data.ConnectorCount;
    item.csvName = data.CsvName;
    item.centerRadius = data.CenterRadius;
    item.diameter = data.Diameter;
    item.height = data.Height;
    item.width = data.Width;
    if (!data.Manufacturer) {
      item.manufacturer = data.Manufacturer;
    };
    item.familyCategoryName = data.FamilyCategoryName;
    item.jBoxType = data.JBoxType;
    this.addFamilyInformationFacade.updateLocalStorage(GlobalConstants.FAMILY_INFORMATION_ITEM, item);
  }

  private getModifiedProjectParameters(): void {
    if (Array.isArray(this.item.parameters)) {
      this.item.parameters = { parameters: [] };
    }
    if (this.isProjectDataBtnDisabled) {
      this.addFamilyInformationFacade.updateLocalStorage(GlobalConstants.PROJECT_PARAMS, []);
    }
    const result = this.addFamilyInformationFacade.getUpdatedProjectParameters();
    this.item.parameters = result['updatedProjectParameters'];
    const editFamilyItem = this.addFamilyInformationFacade.getEditFamilyInformationItem() as IFamilyInformationItem;
    this.item.pushParameters = editFamilyItem.pushParameters;
  }
}
