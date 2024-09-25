/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, OnInit } from '@angular/core';
import {
  ADD_FAMILY_INFORMATION_FACADE_TOKEN,
  IAddFamilyInformationFacade,
} from '../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { PropertiesListItemsVM } from '../../../../../../../shared/ui/src/lib/models/sysque-properties-list-vm';
import { SysqueSwitchButtonVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-switch-button-vm';
import { SysqueDropdownConnectorsVM } from '../../../../../../../shared/ui/src/lib/models/sysque-dropdown-connectors-vm';
import {
  AddFamilyInformationData,
  AddFamilyInformationReturnCodes,
  FamilyInformationItem,
} from '../../../models/family-information-model';
import { GlobalConstants } from '../../../constants/global-constants';
import { SysqueNumberBoxVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-number-box-vm';
import { IFamilyInformationItem } from '../add-family-information-types';
import { AddFamilyProjectDataInfo } from '../../../../../../utils/src/lib/common-helper/add-family-project-data-info';
import { Subscription } from 'rxjs';
import { Guid } from 'guid-typescript';
import { ImageDescriptionType } from '../../../../../../../shared/ui/src/lib/enums/image-description-type';

@Component({
  selector: 'sysque-user-custom-content-family-information',
  templateUrl: './user-custom-content-family-information.component.html',
  styleUrl: './user-custom-content-family-information.component.scss',
})
export class UserCustomContentFamilyInformation implements OnInit {
  public alertType = AlertType.Warning;
  public warningMessage = '';
  public title = '';
  public image = '';
  public propertiesListItems: PropertiesListItemsVM[] = [];
  public isadditionalWireLengthVisible: boolean = true;
  public additionalWireLengthSpinButtons: boolean = true;
  public additionalWireLengthItems: SysqueNumberBoxVM[] = [];
  public connectorsTitle: string;
  public connectorsItems: SysqueDropdownConnectorsVM[] = [];
  public isSupportDisciplineVisible: boolean = false;
  public supportDisciplineLabel: string;
  public supportDiscipline: string;
  public instanceDescriptionLabel = '';
  public instanceDescription = '';
  public typeDescriptionLabel = '';
  public typeDescription = '';
  public projectDataButtonInfo: SysqueSwitchButtonVM;
  public item: IFamilyInformationItem;
  public isProjectDataBtnDisabled = false;
  public fileName = '';
  public selectedPathSubscription: Subscription;
  public openPdfSubscription: Subscription;
  public getUserCustomImageSubscription: Subscription;

  private alertHeight = 885;
  private withoutAlertHeight = 815;
  private selectedPath: string = '';

  constructor(
    @Inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN) private addFamilyInformationFacade: IAddFamilyInformationFacade
  ) {}

  public ngOnInit(): void {
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
    this.addFamilyInformationFacade.registerControllers();
    const response = this.addFamilyInformationFacade.getFamilyInformationResponse();
    if (response.Data.IsFromAdd) {
      this.item = {
        isSysQueConnectOn: false,
        offsetType: '',
        bendType: '',
        imageDescriptionType: ImageDescriptionType.IDS,
        itemPath: '',
        isFromAdd: false,
        parameters: null,
        pushParameters: '',
        serviceTypeColor: '',
        descriptionInstance: '',
        descriptionType: '',
        id: '',
        isDefault: false,
        defaultFor: '',
        displayPosition: '',
        position: '',
        image: '',
        isDisabled: false,
        tooltipItems: [],
        tooltipVisible: false,
        specId: '',
        name: '',
        fittingType: '',
        connectors: '',
        shape: '',
        lengthTooltip: '',
        manufacturer: '',
        sizeRange: '',
        serviceType: '',
        isFromEdit: false,
        isFromDuplicate: false,
        systemName: '',
        electricalType: '',
        isClearence: false,
        partType: null,
        isWall: false,
        connectorCount: 0,
        lineWeight: '',
        linePattern: '',
        length: '',
        serviceTypes: [],
        supportDiscipline: '',
        material: '',
        csvName: '',
        panelCircuitChecked: false,
        totalBendRun: '',
        addedWireLength: '',
        isEquipment: false,
        jBoxType: '',
        pdfLocation: '',
        isUpgradeFieldFabBend: "false",
        takeUp: '',
        extraField: '',
        familyCategoryName: '',
        leadOutLength: '',
        guid: '',
        model: '',
        nominalSize: '',
        userCustomFamilyID: '',
        itemType: '',
        bendRadius: '',
        leadLength: '',
        angle: '',
        category: '',
        unit: '',
        spacing: '',
        distFromFittings: '',
        distFromCoupling: '',
        distFromBeam: '',
        diameter: '',
        centerRadius: '',
        depth: '',
        width: '',
        height: '',
        errorHangerRodLength: '',
        errorHangerColor: '',
        rodDiameter: '',
        noOverride: false,
        isEditViewSettings: false,
        isHanger: "false",
      };
      this.item.itemType = response.Data.ItemType;
      this.item.fittingType = response.Data.FittingType;
      this.item.shape = response.Data.Shape;
      this.item.isHanger = response.Data.IsHanger;
      this.item.systemName = response.Data.SystemName;
      this.item.itemPath = decodeURIComponent(response.Data.PathItem);
      this.item.isFromAdd = response.Data.IsFromAdd;
      this.item.category = response.Data.Category;
      this.item.name = response.Data.Name;
      this.item.isFromEdit = response.Data.IsFromEdit;
      this.item.isFromDuplicate = response.Data.IsFromDuplicate;
      this.item.specId = response.Data.SpecId;
      this.item.image = response.Data.Image;
      this.item.manufacturer = response.Data.Manufacturer;
      this.item.sizeRange = response.Data.SizeRange;
      this.item.connectors = response.Data.Connector;
      this.item.bendRadius = response.Data.BendRadius;
      this.item.leadLength = response.Data.LeadLength;
      this.item.leadOutLength = response.Data.LeadOutLength;
      this.item.takeUp = response.Data.TakeUp;
      this.item.id = response.Data.Id;
    } else {
      this.item = this.addFamilyInformationFacade.getFamilyInformationItem();
    }
    this.addFamilyInformationFacade.updateLocalStorage(GlobalConstants.PROJECT_PARAMS, []);
    this.setFamilyInformationData(response.Data, this.item);
    this.handleMessages(response);
    this.initData();
  }

  public ngOnDestroy(): void {
    if (this.selectedPathSubscription) {
      this.selectedPathSubscription.unsubscribe();
    }
    if (this.openPdfSubscription) {
      this.openPdfSubscription.unsubscribe();
    }
    if (this.getUserCustomImageSubscription) {
      this.getUserCustomImageSubscription.unsubscribe();
    }
  }

  //#region data initialization
  private initData(): void {
    this.titleInit();
    this.initGuid();
    this.imageInit();
    this.propertiesInit();
    this.addtionalWireLengthInit();
    this.connectorsInit();
    this.instanceDescriptionInit();
    this.typeDescriptionInit();
    this.pdfLocationInit();
    this.projectDataInit();
  }

  private titleInit(): void {
    this.title = 'Custom Content';
  }

  private initGuid(): void {
    this.item.guid = this.item.isFromEdit ? this.item.guid : Guid.create().toString();
  }

  private imageInit(): void {
    this.image = 'data:image/png;base64,' + this.item.image;
  }

  private propertiesInit(): void {
    this.propertiesListItems = [
      {
        label: GlobalConstants.DISCIPLINE_LABEL,
        value: this.item.supportDiscipline,
        isEditable: true,
      },
      {
        label: GlobalConstants.PART_TYPE_LABEL,
        value: this.item.fittingType,
        isEditable: true,
      },
      {
        label: GlobalConstants.CATEGORY_LABEL,
        value: this.item.category,
        isEditable: true,
      },
      {
        label: GlobalConstants.MANUFACTURER_LABEL,
        value: this.item.manufacturer,
        isEditable: true,
      },
      {
        label: GlobalConstants.PART_ID_LABEL,
        value: this.item.model,
        isEditable: true,
      },
      {
        label: GlobalConstants.NOMINAL_SIZE_LABEL,
        value: this.item.nominalSize,
        isEditable: true,
      },
    ];
  }

  private addtionalWireLengthInit(): void {
    this.additionalWireLengthItems = [
      {
        label: GlobalConstants.ADDED_WIRE_LENGTH_LABEL,
        value: Number(this.item.addedWireLength),
        isMetric: this.isMetric,
        height: '30',
        width: '122',
      },
    ];
  }

  private connectorsInit(): void {
    if(this.item.connectorCount === 0) {
      return;
    }
    const itemConnectors = this.item.connectors;
    let selectedConnectors = [];
    if (itemConnectors) {
      selectedConnectors = itemConnectors?.split(' x ').map(x => x.trim());
    }
    this.connectorsTitle = '';
    const connectors = this.addFamilyInformationFacade.getUserCustomContentConnectors();
    const connectorsCount = this.item.connectorCount;
    for (let i = 0; i < connectorsCount; i++) {
      this.connectorsItems.push({
        label: '',
        data: connectors.map((x) => x.connector),
        selectedValue: Array.isArray(selectedConnectors)
        ? connectors?.find(x => x.connector === selectedConnectors[i])?.connector
              : connectors?.find(x => x.connector === selectedConnectors)?.connector,    
          width: '152'
      });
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

  private pdfLocationInit(): void {
    this.fileName = !this.item.pdfLocation ? '' : this.item.pdfLocation.split('\\').pop()?.split('/').pop() || '';
  }

  private projectDataInit(): void {
    this.projectDataButtonInfo = {
      title: GlobalConstants.PROJECT_DATA_LABEL,
      enabled: Array.isArray(this.item.parameters) && this.item.parameters.length > 0,
      labelForEnabled: GlobalConstants.ENABLED,
      labelForDisabled: GlobalConstants.DISABLED,
      hasOptionButton: true,
    };
  }

  //#endregion

  private handleMessages(response: FamilyInformationItem): void {
    if (
      response.ReturnCode == AddFamilyInformationReturnCodes.Success ||
      response.ReturnCode == AddFamilyInformationReturnCodes.NoMessage
    ) {
      this.hideAlert();
    }
  }

  public onButtonClick(): void {
    this.getUserCustomImageSubscription = this.addFamilyInformationFacade
      .getUserCustomImage(this.item.systemName, this.item.name)
      .subscribe((response) => {
        if (response !== '' && response !== null && response !== undefined) {
          this.image = 'data:image/png;base64,' + response;
          this.item.image = response;
        }
      });
  }

  public onPropertiesValueChanged($event: { value: string; label: string }): void {
    switch ($event.label) {
      case GlobalConstants.DISCIPLINE_LABEL:
        this.item.supportDiscipline = $event.value;
        break;
      case GlobalConstants.PART_TYPE_LABEL:
        this.item.fittingType = $event.value.toString();
        break;
      case GlobalConstants.CATEGORY_LABEL:
        this.item.category = $event.value.toString();
        break;
      case GlobalConstants.MANUFACTURER_LABEL:
        this.item.manufacturer = $event.value;
        break;
      case GlobalConstants.PART_ID_LABEL:
        this.item.model = $event.value.toString();
        break;
      case GlobalConstants.NOMINAL_SIZE_LABEL:
        this.item.nominalSize = $event.value.toString();
        break;
    }
  }

  public onAdditionalWireLengthValueChanged($event: { value: string; label: string }): void {
    this.item.addedWireLength = $event.value;
  }

  public onInstanceDescriptionValueChanged($event: string): void {
    this.item.descriptionInstance = $event;
  }

  public onTypeDescriptionValueChanged($event: string): void {
    this.item.descriptionType = $event;
  }

  public onAttachFileClicked(): void {
    this.selectedPathSubscription = this.addFamilyInformationFacade.getPdfLocationPath().subscribe((data) => {
      this.selectedPath = data;
      this.fileName = data.split('\\').pop()?.split('/').pop() || '';
      this.item.pdfLocation = data;
    });
  }

  public onOpenPdf(): void {
    this.openPdfSubscription = this.addFamilyInformationFacade
      .openPdfFile(this.item.pdfLocation)
      .subscribe((response) => {
        if (response == AddFamilyInformationReturnCodes.PdfDoesNotExist) {
          this.showAlert(GlobalConstants.PDF_FILE_DOES_NOT_EXIST, AlertType.Warning);
        }
      });
  }

  public onConnectorValueChanged($event: { value: string; label: string; index: number }): void {
    const selectedConnectors = this.item.connectors.split(' x ').map((x) => x.trim());
    selectedConnectors[$event.index] = $event.value;
    this.item.connectors = selectedConnectors.join(' x ');
  }

  public doneClick(): void {
    if (!this.validateInput()) {
      return;
    }
    new AddFamilyProjectDataInfo(this.addFamilyInformationFacade).getModifiedProjectParameters(
      this.item,
      this.isProjectDataBtnDisabled
    );
    //dispatch saveFamilyInformationInXml - call the backend to save the information in the xml file
    this.addFamilyInformationFacade.saveFamilyInformationInXml(this.item);
  }

  public handleStorageEvent(event: StorageEvent): void {
    if (event.key === 'familyInformationSaveResponse') {
      if (event.newValue === '') {
        return;
      }
      const response = JSON.parse(event.newValue);
      if (response == AddFamilyInformationReturnCodes.Success) {
        this.addFamilyInformationFacade.updateItem(this.item);
        this.addFamilyInformationFacade.sendClosePopupAction();
      }
    }
  }

  public onProjectDataButtonClicked(): void {
    this.addFamilyInformationFacade.onClickedToOpenProjectData();
  }

  public onProjectDataSwitchClicked(button: SysqueSwitchButtonVM): void {
    this.isProjectDataBtnDisabled = !button.enabled;
  }

  public validateInput(): boolean {
    if (this.item.addedWireLength === '') {
      this.showAlert(GlobalConstants.ENTER_ADDED_WIRE_LENGTH, AlertType.Warning);
      return false;
    }
    if (this.item.manufacturer === '') {
      this.showAlert(GlobalConstants.ENTER_MANUFACTURER_NAME, AlertType.Warning);
      return false;
    }
    if (this.item.model === '') {
      this.showAlert(GlobalConstants.ENTER_PART_ID, AlertType.Warning);
      return false;
    }
    if (this.item.nominalSize === '') {
      this.showAlert(GlobalConstants.ENTER_NOMINAL_SIZE, AlertType.Warning);
      return false;
    }
    if (this.item.pdfLocation === '') {
      this.showAlert(GlobalConstants.SELECT_PDF_PATH, AlertType.Warning);
      return false;
    }
    return true;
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
    this.warningMessage = '';
  }

  //#endregion

  private get isMetric(): boolean {
    return this.item.unit === GlobalConstants.METRIC;
  }

  private setFamilyInformationData(data: AddFamilyInformationData, item: IFamilyInformationItem): void {
    item.connectorCount = data.ConnectorCount;
    item.familyCategoryName = data.FamilyCategoryName;
    item.jBoxType = data.JBoxType;
    item.partType = item.fittingType;
    item.manufacturer ||= data.Manufacturer;
    item.supportDiscipline ||= data.SupportDisciplines;
    item.model ||= data.Model;
    item.nominalSize ||= data.NominalSize;
    item.pdfLocation ||= data.PdfLocation;
    item.addedWireLength ||= data.Length;
    if (!item.isFromEdit) {
      item.guid = data.Guid;
    }
    this.addFamilyInformationFacade.updateLocalStorage(GlobalConstants.FAMILY_INFORMATION_ITEM, item);
  }
}
