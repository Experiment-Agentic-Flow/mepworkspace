/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import {
  ADD_FAMILY_INFORMATION_FACADE_TOKEN,
  IAddFamilyInformationFacade,
} from '../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { PropertiesListItemsVM } from '../../../../../../../shared/ui/src/lib/models/sysque-properties-list-vm';
import { SysqueSwitchButtonVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-switch-button-vm';
import { SysqueDropdownConnectorsVM } from '../../../../../../../shared/ui/src/lib/models/sysque-dropdown-connectors-vm';
import {
  SysqueSizeRangeItemsVM,
  SysqueSizeRangeVM,
} from '../../../../../../../shared/ui/src/lib/models/sysque-size-range-vm';
import {
  AddFamilyInformationData,
  AddFamilyInformationReturnCodes,
  FamilyInformationItem,
} from '../../../models/family-information-model';
import { GlobalConstants } from '../../../constants/global-constants';
import { SysqueNumberBoxVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-number-box-vm';
import { IFamilyInformationItem } from '../add-family-information-types';
import { LineGraphicsDialogConfig } from '../line-graphics';
import { AddFamilyProjectDataInfo } from '../../../../../../utils/src/lib/common-helper/add-family-project-data-info';
import { CreateServiceTypeDialogConfig } from '../create-service-type';
import { DeleteServiceTypeDialogConfig } from '../delete-service-type';
import { AcrylicSurfaceService } from '../../../acrylic-surface/acrylic-surface.service';
import { ImageDescriptionType } from '../../../../../../../shared/ui/src/lib/enums/image-description-type';

@Component({
  selector: 'sysque-conduit-family-information',
  templateUrl: './conduit-family-information.component.html',
  styleUrls: ['./conduit-family-information.component.scss'],
})
export class ConduitFamilyInformation implements OnInit {
  //#region Public members

  public alertType = AlertType.Warning;
  public warningMessage = '';
  public title = '';
  public image = '';
  public propertiesListItems: PropertiesListItemsVM[] = [];
  public isLengthVisible = false;
  public lengthSpinButtons = true;
  public lengthItems: SysqueNumberBoxVM[] = [];
  public isServiceTypeVisible = true;
  public serviceTypeName = '';
  public serviceTypeData: string[] = [];
  public serviceTypePlaceholder = 'Service Type';
  public angleSpinButtons = true;
  public isAngleVisible = false;
  public angleItems: SysqueNumberBoxVM[] = [];
  public areConnectorsVisible = false;
  public connectorsTitle: string;
  public connectorsItems: SysqueDropdownConnectorsVM[] = [];
  public isSupportDisciplineVisible = false;
  public supportDisciplineLabel: string;
  public supportDiscipline: string;
  public instanceDescriptionLabel = '';
  public instanceDescription = '';
  public typeDescriptionLabel = '';
  public typeDescription = '';
  public projectDataButtonInfo: SysqueSwitchButtonVM;
  public isHangerVisible = true;
  public hangerButtonInfo: SysqueSwitchButtonVM;
  public isPanelCircuitVisible = false;
  public panelCircuitButtonInfo: SysqueSwitchButtonVM;
  public dataGrid: SysqueSizeRangeVM;
  public item: IFamilyInformationItem;
  public lineGraphicsDialogConfig: LineGraphicsDialogConfig;
  public isLineGraphicsDialogOpen = false;
  public menuItems = [
    { label: GlobalConstants.AddServiceMenuItem, disabled: false, imageSrc: 'assets/img/Add-Black.png' },
    { label: GlobalConstants.RemoveServiceMenuItem, disabled: false, imageSrc: 'assets/img/Delete.png' },
    { label: GlobalConstants.LineGraphicsMenuItem, disabled: false, imageSrc: 'assets/img/Line-Graphics.png' },
  ];
  public createServiceTypeDialogConfig: CreateServiceTypeDialogConfig;
  public isCreateServiceTypeDialogOpen = false;

  public deleteServiceTypeDialogConfig: DeleteServiceTypeDialogConfig;
  public isDeleteServiceTypeDialogOpen = false;

  //#endregion

  //#region Private members

  private alertHeight = 885;
  private withoutAlertHeight = 815;
  public isProjectDataBtnDisabled: boolean = false;

  //#endregion

  constructor(
    @Inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN) private addFamilyInformationFacade: IAddFamilyInformationFacade) {}

  public ngOnInit(): void {
    window.addEventListener(GlobalConstants.STORAGE, this.handleStorageEvent.bind(this));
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
      this.item.id  = response.Data.Id;
      this.item.shape = response.Data.Shape;
      this.item.sizeRange = response.Data.SizeRange;
      this.item.manufacturer = response.Data.Manufacturer;
      this.item.systemName = response.Data.SystemName;
      this.item.image = response.Data.Image;
      this.item.category = response.Data.Category;
      this.item.name = response.Data.Name;
      this.item.isFromEdit = response.Data.IsFromEdit;
      this.item.isFromAdd = response.Data.IsFromAdd;
      this.item.isFromDuplicate = response.Data.IsFromDuplicate;
      this.item.connectors = response.Data.Connector;
      this.item.bendRadius = response.Data.BendRadius;
      this.item.leadLength = response.Data.LeadLength;
      this.item.leadOutLength = response.Data.LeadOutLength;
      this.item.takeUp = response.Data.TakeUp;
      this.item.itemPath = decodeURIComponent(response.Data.PathItem);
      localStorage.removeItem('AddToSystem');
    } else {
      this.item = this.addFamilyInformationFacade.getFamilyInformationItem();
    }
    this.addFamilyInformationFacade.updateLocalStorage(GlobalConstants.PROJECT_PARAMS, []);
    this.setFamilyInformationData(response.Data, this.item);
    this.handleMessages(response);
    this.initData();
  }

  /**
   * Lifecycle hook that is called when the component is destroyed.
   * It removes the event listener for the 'storage' event.
   */
  public ngOnDestroy(): void {
    window.removeEventListener('storage', this.handleStorageEvent.bind(this));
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
    this.panelCircuitInit();
    this.hangerInit();
    this.sizeRangeInit();
  }

  private titleInit(): void {
    if (this.item.isFromDuplicate || (this.item.itemType === 'ElectricalTypeItems' && this.item.isFromAdd)) {
      this.title = GlobalConstants.NEW_CONDUIT_TITLE;
    } else {
      this.title = this.item.name;
    }
  }

  private imageInit(): void {
    this.image = 'data:image/png;base64,' + this.item.image;
  }

  private propertiesInit(): void {
    this.propertiesListItems = [
      {
        label: this.item.isFromDuplicate || (this.item.itemType === 'ElectricalTypeItems' && this.item.isFromAdd) ? GlobalConstants.CONDUIT_NAME_LABEL : GlobalConstants.ITEM_TYPE_LABEL,
        value: this.item.isFromDuplicate || (this.item.itemType === 'ElectricalTypeItems' && this.item.isFromAdd) ? '' : this.item.fittingType,
        isEditable: this.item.isFromDuplicate || (this.item.itemType === 'ElectricalTypeItems' && this.item.isFromAdd),
      },
      {
        label: GlobalConstants.MANUFACTURER_LABEL,
        value: this.item.manufacturer,
        isEditable: false,
      },
    ];

    if (this.isElectricalTypeItems) {
      this.propertiesListItems.push({
        label: GlobalConstants.MATERIAL_LABEL,
        value: this.item.material,
        isEditable: !this.item.isFromEdit && !this.item.isFromAdd,
      });
    }

    this.propertiesListItems.push({
      label: GlobalConstants.ID_LABEL,
      value: this.item.id,
      isEditable: false,
    });

    if (this.item.isEquipment) {
      this.propertiesListItems.push({
        label: GlobalConstants.ADDED_WIRE_LENGTH_LABEL,
        value: this.item.addedWireLength,
        isEditable: !this.item.isFromEdit && !this.item.isFromAdd,
      });
    }
  }

  private lengthInit(): void {
    this.isLengthVisible = this.isElectricalTypeItems;
    this.lengthItems = [
      {
        label: GlobalConstants.LENGTH_LABEL,
        value: this.isMetric
          ? this.addFamilyInformationFacade.convertFeetToMm(Number(this.item.length))
          : Number(this.item.length),
        isMetric: this.isMetric,
        height: '30',
        width: '100',
      },
    ];
  }

  private serviceTypeInit(): void {
    this.serviceTypeName = GlobalConstants.SERVICE_TYPE_LABEL;
    this.isServiceTypeVisible = this.isElectricalTypeItems;
    this.serviceTypeData = this.item.serviceTypes
      ?.sort((a, b) => a.ServiceName.localeCompare(b.ServiceName))
      .map((x) => x.ServiceName);
    this.item.serviceType = this.serviceTypePlaceholder =
      this.item.serviceType === '' ? this.serviceTypeData[0] : this.item.serviceType;
  }

  private angleInit(): void {
    this.isAngleVisible = (this.isAddDefaultItem && !this.checkFittingType()) || this.isElectricalTypeItems;
    this.angleItems = [
      {
        label: GlobalConstants.MAX_BEND_ANGLE_LABEL,
        value: this.isAddDefaultItem === true ? Number(this.item.angle) : Number(this.item.totalBendRun),
        isAngle: true,
        height: '30',
        width: '124',
      },
    ];
  }

  private checkFittingType(): boolean {
    return (
      this.item.fittingType.includes(GlobalConstants.UNION) ||
      this.item.fittingType.includes(GlobalConstants.TRANSITION) ||
      this.item.fittingType.includes(GlobalConstants.NORMAL) ||
      (this.item.fittingType.includes(GlobalConstants.MULTI_PORT) && this.item.angle == '')
    );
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
   
    this.connectorsTitle = GlobalConstants.CONNECTORS_LABEL;
    const connectors = this.addFamilyInformationFacade.getConduitConnectors();
    const connectorsCount = this.item.connectorCount;
    this.areConnectorsVisible = connectorsCount > 0;
    for (let i = 0; i < connectorsCount; i++) {
      this.connectorsItems.push({
        label: `C${i + 1}`,
        data: connectors.map(x => x.connector),
        selectedValue: Array.isArray(selectedConnectors)
        ? connectors?.find(x => x.connector === selectedConnectors[i])?.connector
        : connectors?.find(x => x.connector === selectedConnectors)?.connector,      });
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
      enabled: Array.isArray(this.item.parameters) && this.item.parameters.length > 0,
      labelForEnabled: GlobalConstants.ENABLED,
      labelForDisabled: GlobalConstants.DISABLED,
      hasOptionButton: true,
    };
  }

  private panelCircuitInit(): void {
    this.isPanelCircuitVisible = this.isElectricalTypeItems || (this.isAddDefaultItem && this.item.panelCircuitChecked);
    this.panelCircuitButtonInfo = {
      title: GlobalConstants.PANEL_CIRCUIT_LABEL,
      enabled: this.item.panelCircuitChecked,
      labelForEnabled: GlobalConstants.ENABLED,
      labelForDisabled: GlobalConstants.DISABLED,
      hasOptionButton: false,
    };
  }

  private sizeRangeInit(): void {
    this.dataGrid = new SysqueSizeRangeVM();
    this.dataGrid.title = GlobalConstants.SIZE_RANGE_LABEL;
    this.dataGrid.sizeRangeItems = this.addFamilyInformationFacade.convertConduitStringToSysqueSizeRangeVM(
      this.item.sizeRange
    );
    console.log('This is size range', this.dataGrid);
  }

  private hangerInit(): void {
    this.isHangerVisible =
      (this.item.itemPath.includes(GlobalConstants.IMPERIAL_HANGERS) ||
        this.item.itemPath.includes(GlobalConstants.METRIC_HANGERS)) &&
      this.item.isHanger === GlobalConstants.TRUE;
    this.hangerButtonInfo = {
      title: GlobalConstants.HANGER_LABEL,
      enabled: this.item.isHanger === GlobalConstants.TRUE,
      labelForEnabled: GlobalConstants.YES,
      labelForDisabled: GlobalConstants.NO,
      hasOptionButton: false,
    };

    this.isSupportDisciplineVisible = this.item.isHanger === GlobalConstants.TRUE;
  }

  private handleMessages(response: FamilyInformationItem): void {
    if (
      response.ReturnCode == AddFamilyInformationReturnCodes.Success ||
      response.ReturnCode == AddFamilyInformationReturnCodes.NoMessage
    ) {
      this.hideAlert();
    } else if (response.ReturnCode == AddFamilyInformationReturnCodes.InvalidFamilies) {
      this.showAlert(GlobalConstants.PLEASE_UPDATE_FAMILIES_AND_TRY_AGAIN, AlertType.Warning);
    }
  }

  //#endregion

  public onPropertiesValueChanged($event: { value: string; label: string }): void {
    switch ($event.label) {
      case GlobalConstants.CONDUIT_NAME_LABEL:
        this.item.name = $event.value;
        break;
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

  public onLengthValueChanged($event: { value: string; label: string }): void {
    this.item.length = this.isMetric
      ? this.addFamilyInformationFacade.convertMmToFeet(Number($event.value))?.toString()
      : $event.value;
  }

  public onServiceTypeValueChanges($event: string): void {
    this.item.serviceType = $event.toString();
  }

  public onAngleValueChanged($event: { value: string; label: string }): void {
    this.item.angle = $event.value;
  }

  public onConnectorValueChanged($event: { value: string; label: string }): void {
    const index = Number($event.label.replace('C', '')) - 1;
    const selectedConnectors = this.item.connectors.split(' x ').map((x) => x.trim());
    selectedConnectors[index] = $event.value;
    this.item.connectors = selectedConnectors.join(' x ');
  }

  public onPanelCircuitClicked(button: SysqueSwitchButtonVM): void {
    this.item.panelCircuitChecked = button.enabled;
  }

  public onHangerSwitchClicked(button: SysqueSwitchButtonVM): void {
    this.item.isHanger = button.enabled ? GlobalConstants.TRUE : GlobalConstants.FALSE;
    if (button.enabled) {
      this.isSupportDisciplineVisible = true;
    } else {
      this.areConnectorsVisible = false;
    }
  }

  public onSupportDisciplineValueChanged($event: string): void {
    this.item.supportDiscipline = $event;
  }

  public onInstanceDescriptionValueChanged($event: string): void {
    this.item.descriptionInstance = $event;
  }

  public onTypeDescriptionValueChanged($event: string): void {
    this.item.descriptionType = $event;
  }

  public onSizeRangeSelectedItems($event: SysqueSizeRangeItemsVM[]): void {
    this.dataGrid.sizeRangeItems.forEach((element) => {
      element.isChecked = $event.some((x) => x.id === element.id) ? 1 : 0;
    });
    this.item.sizeRange = this.addFamilyInformationFacade.convertConduitSysqueSizeRangeVMToString(
      this.dataGrid.sizeRangeItems
    );
    this.addFamilyInformationFacade.updateLocalStorage(GlobalConstants.FAMILY_INFORMATION_ITEM, this.item);
  }

  public onProjectDataButtonClicked(): void {
    this.addFamilyInformationFacade.onClickedToOpenProjectData();
  }

  public async doneClick(): Promise<void> {
    if (!this.validateInput()) {
      return;
    }
    new AddFamilyProjectDataInfo(this.addFamilyInformationFacade).getModifiedProjectParameters(
      this.item,
      this.isProjectDataBtnDisabled
    );
    await this.addFamilyInformationFacade.saveFamilyInformationInXml(this.item);

    // Set the line graphics success flag to true to update items in dockable/add fitting windows
    localStorage.removeItem(GlobalConstants.LINE_GRAPHICS_SUCCESS);
    localStorage.setItem(GlobalConstants.LINE_GRAPHICS_SUCCESS, 'true');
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
      } else if (response == AddFamilyInformationReturnCodes.InvalidFamilies) {
        this.showAlert(GlobalConstants.PLEASE_UPDATE_FAMILIES_AND_TRY_AGAIN, AlertType.Warning);
      } else if (response == AddFamilyInformationReturnCodes.IdError) {
        this.showAlert(GlobalConstants.PLEASE_ENTER_ID_FIELD, AlertType.Warning);
      } else if (response == AddFamilyInformationReturnCodes.NameAlreadyExistsInSystem) {
        this.showAlert(GlobalConstants.CONDUIT_ALREADY_EXISTS_IN_ANOTHER_SYSTEM, AlertType.Warning);
      } else if (response == AddFamilyInformationReturnCodes.NameAlreadyExistsInRevit) {
        this.showAlert(GlobalConstants.CONDUIT_NAME_ALREADY_EXISTS_IN_REVIT, AlertType.Warning);
      } else if (response == AddFamilyInformationReturnCodes.FamilyAlreadyAddedInSystem) {
        this.showAlert(GlobalConstants.THIS_FAMILY_IS_ALREADY_ADDED_IN_SYSTEM, AlertType.Warning);
      }
    }
  }

  public validateInput(): boolean {
    if (this.item.name === '') {
      this.showAlert(GlobalConstants.PLEASE_ENTER_CONDUIT_NAME, AlertType.Warning);
      return false;
    }
    if (this.isLengthVisible && Number(this.item.length) <= 0) {
      this.showAlert(GlobalConstants.LENGTH_SHOULD_BE_GREATER_THAN_ZERO, AlertType.Warning);
      return false;
    }
    return true;
  }

  /**
   * Handles the context menu item click
   * @param item - the item that was clicked
   */
  public handleContextMenuItem(item: string): void {
    switch (item) {
      case GlobalConstants.AddServiceMenuItem:
        this.openCreateServiceTypeDialog();
        break;
      case GlobalConstants.RemoveServiceMenuItem:
        this.openDeleteServiceTypeDialog();
        break;
      case GlobalConstants.LineGraphicsMenuItem:
        this.openLineGraphicsDialog();
        break;
    }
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

  private get isElectricalTypeItems(): boolean {
    return this.item.itemType === GlobalConstants.ELECTRICAL_TYPE_ITEMS;
  }

  private get isAddDefaultItem(): boolean {
    return this.item.itemType === GlobalConstants.ADD_DEFAULT_ITEM;
  }

  private get isMetric(): boolean {
    return this.item.unit === GlobalConstants.METRIC;
  }

  public onProjectDataSwitchClicked(button: SysqueSwitchButtonVM): void {
    this.isProjectDataBtnDisabled = !button.enabled;
  }

  private setFamilyInformationData(data: AddFamilyInformationData, item: IFamilyInformationItem): void {
    item.serviceTypes = data.ServiceTypes;
    item.electricalType = data.ElectricalType;
    item.isClearence = data.IsClearance;
    item.partType = data.PartType;
    if (this.isAddDefaultItem) {
      item.fittingType = data.FittingType;
      item.isEquipment = data.IsEquipment;
    }
    if(data.IsFromAdd){
      item.sizeRange = data.SizeRange;
      item.id = data.Id;
      item.manufacturer = data.Manufacturer;
      item.fittingType = data.FittingType;
    }
    
    item.angle = data.Angle ?? item.angle;
    item.isWall = data.IsWall;
    item.bendType = data.BendType;
    item.connectorCount = data.ConnectorCount;
    item.length = data.Length ?? item.length;
    item.csvName = data.CsvName;
    item.centerRadius = data.CenterRadius;
    item.diameter = data.Diameter;
    item.height = data.Height;
    item.width = data.Width;
    item.material = data.Material ?? item.material;
    item.familyCategoryName = data.FamilyCategoryName;
    item.panelCircuitChecked = data.PanelCircuitChecked;
    this.addFamilyInformationFacade.updateLocalStorage(GlobalConstants.FAMILY_INFORMATION_ITEM, item);
  }

  // #region Create Service Type

  //Set the dialog config for create service type
  public openCreateServiceTypeDialog(): void {
    this.createServiceTypeDialogConfig = {
      serviceTypeName: '',
      serviceTypes: this.item.serviceTypes.map((x) => x.ServiceName),
      apply: () => this.applyCreateServiceTypeChanges(),
      close: () => this.closeCreateServiceTypeDialog(),
    };
    // Open dialog
    this.isCreateServiceTypeDialogOpen = true;
  }

  //Apply the changes made in the dialog
  public applyCreateServiceTypeChanges(): void {
    //apply the changes
    const serviceType = this.addFamilyInformationFacade.applyCreateServiceTypeChanges(this.item, this.createServiceTypeDialogConfig);
    this.serviceTypePlaceholder = this.serviceTypeName = this.createServiceTypeDialogConfig.serviceTypeName;
    this.serviceTypeData = this.item.serviceTypes.map(x => x.ServiceName);
     //close the dialog
     this.closeCreateServiceTypeDialog();
    //save in the backend the new service type
    this.addFamilyInformationFacade.saveServiceType(serviceType);
  }

  //Close the create service type dialog
  private closeCreateServiceTypeDialog(): void {
    this.isCreateServiceTypeDialogOpen = false;
  }

  // #region Remove Service Type

  //Set the dialog config for delete service type
  public openDeleteServiceTypeDialog(): void {
    this.deleteServiceTypeDialogConfig = {
      apply: () => this.applyDeleteServiceTypeChanges(),
      close: () => this.closeDeleteServiceTypeDialog(),
    };
    // Open dialog
    this.isDeleteServiceTypeDialogOpen = true;
  }

  //Apply the changes made in the dialog
  public applyDeleteServiceTypeChanges(): void {
    const selectedServiceType = this.item.serviceTypes.find((x) => x.ServiceName === this.item.serviceType);
    if (!this.addFamilyInformationFacade.applyDeleteServiceTypeChanges(this.item)) {
      return;
    }
    this.serviceTypePlaceholder = this.serviceTypeName = this.item.serviceType = '<None>';
    this.serviceTypeData = this.item.serviceTypes.map(x => x.ServiceName);
    //close the dialog
    this.closeDeleteServiceTypeDialog();
    //delete in the backend the service type
    this.addFamilyInformationFacade.deleteServiceType(selectedServiceType);
  }

  //Close the delete service type dialog
  private closeDeleteServiceTypeDialog(): void {
    this.isDeleteServiceTypeDialogOpen = false;
  }

  // #region Line Graphics

  /**
   * Opens the line graphics dialog
   */
  public openLineGraphicsDialog(): void {
    // Get patterns from facade
    let patterns;
    this.addFamilyInformationFacade.getPatterns().subscribe((data) => (patterns = data));

    // Set dialog config
    this.lineGraphicsDialogConfig = {
      color: this.item.serviceTypeColor ? this.item.serviceTypeColor : '#000000',
      patterns: patterns,
      currentPattern: this.item.linePattern ? this.item.linePattern : patterns[0],
      lineWeight: this.item.lineWeight ? Number(this.item.lineWeight) : 1,
      apply: () => this.applyChanges(),
      close: () => this.closeLineGraphicsDialog(),
    };

    // Open dialog
    this.isLineGraphicsDialogOpen = true;
  }

  /**
   * Updates the line graphics info with the changes made in the dialog
   */
  public applyChanges(): void {
    // Apply line graphics changes
    this.item = this.addFamilyInformationFacade.applyChangesForLineGraphics(this.item, this.lineGraphicsDialogConfig);

    this.closeLineGraphicsDialog();
  }

  /**
   * Closes the line graphics dialog
   */
  public closeLineGraphicsDialog(): void {
    this.isLineGraphicsDialogOpen = false;
  }
}
