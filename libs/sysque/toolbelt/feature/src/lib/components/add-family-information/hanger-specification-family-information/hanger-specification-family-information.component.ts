/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject } from '@angular/core';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import {
  ADD_FAMILY_INFORMATION_FACADE_TOKEN,
  IAddFamilyInformationFacade,
} from '../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface';
import { GlobalConstants } from '../../../constants/global-constants';
import {
  AddFamilyInformationData,
  AddFamilyInformationReturnCodes,
  FamilyInformationItem,
} from '../../../models/family-information-model';
import { IFamilyInformationItem } from '../add-family-information-types';
import { SysqueSwitchButtonVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-switch-button-vm';
import { SysqueNumberBoxVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-number-box-vm';
import { PropertiesListItemsVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-properties-list-vm';
import { AddFamilyProjectDataInfo } from '../../../../../../utils/src/lib/common-helper/add-family-project-data-info';
import { ImageDescriptionType } from '../../../../../../../shared/ui/src/lib/enums/image-description-type';

@Component({
  selector: 'sysque-hanger-specification-family-information',
  templateUrl: './hanger-specification-family-information.component.html',
  styleUrl: './hanger-specification-family-information.component.scss',
})
export class HangerSpecificationFamilyInformation {
  public alertType = AlertType.Warning;
  public warningMessage = '';
  public title = '';
  public item: IFamilyInformationItem;
  public hangerButtonInfo: SysqueSwitchButtonVM;
  public propertiesListItems: PropertiesListItemsVM[] = [];

  public maxDiameterItems: SysqueNumberBoxVM[] = [];
  public maxDiameterSpinButtons = true;

  public maxWidthItems: SysqueNumberBoxVM[] = [];
  public maxWidthSpinButtons = true;

  public maxDepthItems: SysqueNumberBoxVM[] = [];
  public maxDepthSpinButtons = true;

  public rodDiameterItems: SysqueNumberBoxVM[] = [];
  public rodDiameterSpinButtons = true;

  public instanceDescriptionLabel = '';
  public instanceDescription = '';
  public instanceDescriptionHeight = '32px';
  public instanceDescriptionWidth = '295px';

  public typeDescriptionLabel = '';
  public typeDescription = '';
  public typeDescriptionHeight = '32px';
  public typeDescriptionWidth = '295px';

  public projectDataButtonInfo: SysqueSwitchButtonVM;
  public isProjectDataBtnDisabled = false;

  public hangerSpacingItems: SysqueNumberBoxVM[] = [];
  public hangerSpacingSpinButtons = true;

  public distanceFromFittingsItems: SysqueNumberBoxVM[] = [];
  public distanceFromFittingsSpinButtons = true;

  public distanceFromCouplingsItems: SysqueNumberBoxVM[] = [];
  public distanceFromCouplingsSpinButtons = true;

  public distanceFromEdgeOfBeamItems: SysqueNumberBoxVM[] = [];
  public distanceFromEdgeOfBeamSpinButtons = true;

  public rodLengthItems: SysqueNumberBoxVM[] = [];
  public rodLengthSpinButtons = true;

  public currentColor: string;
  public toggle = false;

  public noOverrideButtonInfo: SysqueSwitchButtonVM;

  public nominalSizesItems = [];

  private alertHeight = 755;
  private withoutAlertHeight = 685;
  public systemShape: string;

  private get isMetric(): boolean {
    return this.item.unit === GlobalConstants.METRIC;
  }

  public get isConduit(): boolean {
    const conduitTypes = ['Conduit', 'FieldFabConduit'];
    return conduitTypes.includes(this.systemShape);
  }

  public get isCableTray(): boolean {
    const cableTrayTypes = ['Ladder Cable Tray', 'Channel Cable Tray', 'Wire Mesh Cable Tray', 'BusWay', 'WireWay'];
    return cableTrayTypes.includes(this.systemShape);
  }

  constructor(
    @Inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN) private addFamilyInformationFacade: IAddFamilyInformationFacade
  ) {}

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

  //#region Data initialization
  private initData(): void {
    this.titleInit();
    this.propertiesInit();
    if (this.isConduit) {
      this.maxDiameterInit();
    } else {
      this.maxWidthInit();
      this.maxDepthInit();
    }
    this.rodDiameterInit();
    this.instanceDescriptionInit();
    this.typeDescriptionInit();
    this.projectDataInit();
    this.hangerSpacingInit();
    this.distanceFromFittingsInit();
    this.distanceFromCouplingsInit();
    this.distanceFromEdgeOfBeamInit();
    this.rodLengthInit();
    this.hangerColorInit();
    this.nominalSizesInit();
    this.noOverrideInit();
  }

  private titleInit(): void {
    this.title = this.item.name;
  }

  private propertiesInit(): void {
    this.propertiesListItems = [
      {
        label: GlobalConstants.MANUFACTURER_LABEL,
        value: this.item.manufacturer,
        isEditable: false,
      },
      {
        label: GlobalConstants.DISCIPLINE_LABEL,
        value: this.item.supportDiscipline,
        isEditable: false,
      },
    ];
  }

  private maxDiameterInit(): void {
    this.maxDiameterItems = [
      {
        label: GlobalConstants.MAX_DIAMETER_LABEL,
        value: Number(this.item.diameter),
        isMetric: this.isMetric,
        height: '32',
        width: '80',
      },
    ];
  }

  private maxWidthInit(): void {
    this.maxWidthItems = [
      {
        label: GlobalConstants.MAX_WIDTH_LABEL,
        value: Number(this.item.width),
        isMetric: this.isMetric,
        height: '32',
        width: '80',
      },
    ];
  }

  private maxDepthInit(): void {
    this.maxDepthItems = [
      {
        label: GlobalConstants.MAX_DEPTH_LABEL,
        value: Number(this.item.depth),
        isMetric: this.isMetric,
        height: '32',
        width: '80',
      },
    ];
  }

  private rodDiameterInit(): void {
    this.rodDiameterItems = [
      {
        label: GlobalConstants.ROD_DIAMETER_LABEL,
        value: Number(this.item.rodDiameter),
        isMetric: this.isMetric,
        height: '32',
        width: '80',
      },
    ];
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

  private hangerSpacingInit(): void {
    this.hangerSpacingItems = [
      {
        label: GlobalConstants.HANGER_SPACING_LABEL,
        value: Number(this.item.spacing),
        isMetric: this.isMetric,
        height: '32',
        width: '80',
      },
    ];
  }

  private distanceFromFittingsInit(): void {
    this.distanceFromFittingsItems = [
      {
        label: GlobalConstants.DISTANCE_FROM_FITTINGS_LABEL,
        value: Number(this.item.distFromFittings === 'NA' ? '0' : this.item.distFromFittings),
        isMetric: this.isMetric,
        height: '32',
        width: '80',
      },
    ];
  }

  private distanceFromCouplingsInit(): void {
    this.distanceFromCouplingsItems = [
      {
        label: GlobalConstants.DISTANCE_FROM_COUPLINGS_LABEL,
        value: Number(this.item.distFromCoupling === 'NA' ? '0' : this.item.distFromCoupling),
        isMetric: this.isMetric,
        height: '32',
        width: '80',
      },
    ];
  }

  private distanceFromEdgeOfBeamInit(): void {
    this.distanceFromEdgeOfBeamItems = [
      {
        label: GlobalConstants.DISTANCE_FROM_EDGE_OF_BEAM_LABEL,
        value: Number(this.item.distFromBeam),
        isMetric: this.isMetric,
        height: '32',
        width: '80',
      },
    ];
  }
  private rodLengthInit(): void {
    this.rodLengthItems = [
      {
        label: GlobalConstants.ROD_LENGTH_LABEL,
        value: Number(this.item.errorHangerRodLength),
        isMetric: this.isMetric,
        height: '32',
        width: '80',
      },
    ];
  }

  private noOverrideInit(): void {
    this.noOverrideButtonInfo = {
      title: GlobalConstants.NO_OVERRIDE_LABEL,
      enabled: this.item.noOverride,
      labelForEnabled: GlobalConstants.Yes,
      labelForDisabled: GlobalConstants.NO,
      hasOptionButton: false,
    };
  }

  private hangerColorInit(): void {
    this.currentColor = this.addFamilyInformationFacade.convertIntARGBToRGBHex(Number(this.item.errorHangerColor));
  }

  private nominalSizesInit(): void {
    this.nominalSizesItems = this.item.sizeRange?.split('x');
  }

  //#endregion

  //#region Event handlers for controlers

  public onPropertiesValueChanged($event: { value: string; label: string }): void {
    switch ($event.label) {
      case GlobalConstants.MANUFACTURER_LABEL:
        this.item.manufacturer = $event.value.toString();
        break;
      case GlobalConstants.DISCIPLINE_LABEL:
        this.item.supportDiscipline = $event.value.toString();
        break;
    }
  }

  public onMaxDiameterChanged($event: { value: string; label: string }): void {
    this.item.diameter = $event.value;
  }

  public onMaxWidthChanged($event: { value: string; label: string }): void {
    this.item.width = $event.value;
  }

  public onMaxDepthChanged($event: { value: string; label: string }): void {
    this.item.depth = $event.value;
  }

  public onRodDiameterChanged($event: { value: string; label: string }): void {
    this.item.rodDiameter = $event.value;
  }

  public onInstanceDescriptionValueChanged($event: string): void {
    this.item.descriptionInstance = $event;
  }

  public onTypeDescriptionValueChanged($event: string): void {
    this.item.descriptionType = $event;
  }

  public onHangerSpacingChanged($event: { value: string; label: string }): void {
    this.item.spacing = $event.value;
  }

  public onDistanceFromFittingsChanged($event: { value: string; label: string }): void {
    this.item.distFromFittings = $event.value === '0' ? 'NA' : $event.value;
  }

  public onDistanceFromCouplingsChanged($event: { value: string; label: string }): void {
    this.item.distFromCoupling = $event.value === '0' ? 'NA' : $event.value;
  }

  public onDistanceFromEdgeOfBeamChanged($event: { value: string; label: string }): void {
    this.item.distFromBeam = $event.value;
  }

  public onRodLengthChanged($event: { value: string; label: string }): void {
    this.item.errorHangerRodLength = $event.value;
  }

  public onColorChange(color: string): void {
    this.currentColor = color;
    let argbValue = this.addFamilyInformationFacade.convertRGBHexToIntARGB(color)?.toString();
    if (argbValue === null || argbValue === undefined) {
      argbValue = this.addFamilyInformationFacade.convertRGBAStringToIntARGB(color)?.toString();
    }
    this.item.errorHangerColor = argbValue;
  }

  public onNoOverrideButtonClicked(button: SysqueSwitchButtonVM): void {
    this.item.noOverride = button.enabled;
  }

  // Method to get the label with the appropriate unit
  public getItemLabelWithUnit(item: string): string {
    return this.isMetric ? `${item}mm` : `${item}"`;
  }

  public doneClick(): void {
    if (!this.validateInput()) {
      return;
    }
    new AddFamilyProjectDataInfo(this.addFamilyInformationFacade).getModifiedProjectParameters(
      this.item,
      this.isProjectDataBtnDisabled
    );
    this.addFamilyInformationFacade.saveFamilyInformationInXml(this.item);
  }

  public handleStorageEvent(event: StorageEvent): void {
    if (event.key === 'familyInformationSaveResponse') {
      if (event.newValue === '') {
        return;
      }
      const response = JSON.parse(event.newValue);
      if (response === AddFamilyInformationReturnCodes.Success) {
        this.addFamilyInformationFacade.updateItem(this.item);
        this.addFamilyInformationFacade.sendClosePopupAction();
      } else if (response === AddFamilyInformationReturnCodes.HangerDiameterAlreadyExists) {
        this.showAlert(GlobalConstants.DIAMETER_ALREADY_EXISTS_IN_CURRENT_SPECIFICATION, AlertType.Warning);
      } else if (response === AddFamilyInformationReturnCodes.HangerWidthAndDepthAlreadyExists) {
        this.showAlert(GlobalConstants.WIDTH_AND_DEPTH_ALREADY_EXISTS_IN_CURRENT_SPECIFICATION, AlertType.Warning);
      }
    }
  }

  /**
   * Handles the click event of the project data button.
   */
  public onProjectDataButtonClicked(): void {
    this.addFamilyInformationFacade.onClickedToOpenProjectData();
  }

  /**
   * Handles the click event of the project data switch button.
   * @param button - The SysqueSwitchButtonVM representing the clicked button.
   */
  public onProjectDataSwitchClicked(button: SysqueSwitchButtonVM): void {
    this.isProjectDataBtnDisabled = !button.enabled;
  }

  //#endregion

  private handleMessages(response: FamilyInformationItem): void {
    if (
      response.ReturnCode == AddFamilyInformationReturnCodes.Success ||
      response.ReturnCode == AddFamilyInformationReturnCodes.NoMessage
    ) {
      this.hideAlert();
    } else if (response.ReturnCode == AddFamilyInformationReturnCodes.HangerDiameterAlreadyExists) {
      this.showAlert(GlobalConstants.DIAMETER_ALREADY_EXISTS_IN_CURRENT_SPECIFICATION, AlertType.Warning);
    } else if (response.ReturnCode == AddFamilyInformationReturnCodes.HangerWidthAndDepthAlreadyExists) {
      this.showAlert(GlobalConstants.WIDTH_AND_DEPTH_ALREADY_EXISTS_IN_CURRENT_SPECIFICATION, AlertType.Warning);
    }
  }

  private validateInput(): boolean {
    if (this.isConduit && Number(this.item.diameter) <= 0) {
      this.showAlert(
        GlobalConstants.MAX_DIAMETER_LABEL + GlobalConstants.SHOULD_BE_GREATER_THAN_ZERO,
        AlertType.Warning
      );
      return false;
    }
    if (this.isCableTray && Number(this.item.width) <= 0) {
      this.showAlert(GlobalConstants.MAX_WIDTH_LABEL + GlobalConstants.SHOULD_BE_GREATER_THAN_ZERO, AlertType.Warning);
      return false;
    }
    if (this.isCableTray && Number(this.item.depth) <= 0) {
      this.showAlert(GlobalConstants.MAX_DEPTH_LABEL + GlobalConstants.SHOULD_BE_GREATER_THAN_ZERO, AlertType.Warning);
      return false;
    }
    if (Number(this.item.spacing) <= 0) {
      this.showAlert(
        GlobalConstants.HANGER_SPACING_LABEL + GlobalConstants.SHOULD_BE_GREATER_THAN_ZERO,
        AlertType.Warning
      );
      return false;
    }
    if (Number(this.item.distFromFittings) < 0) {
      this.showAlert(
        GlobalConstants.DISTANCE_FROM_FITTINGS_LABEL + GlobalConstants.SHOULD_BE_GREATER_OR_EQUAL_TO_ZERO,
        AlertType.Warning
      );
      return false;
    }
    if (Number(this.item.distFromCoupling) < 0) {
      this.showAlert(
        GlobalConstants.DISTANCE_FROM_COUPLINGS_LABEL + GlobalConstants.SHOULD_BE_GREATER_OR_EQUAL_TO_ZERO,
        AlertType.Warning
      );
      return false;
    }
    if (Number(this.item.errorHangerRodLength) <= 0) {
      this.showAlert(GlobalConstants.ROD_LENGTH_LABEL + GlobalConstants.SHOULD_BE_GREATER_THAN_ZERO, AlertType.Warning);
      return false;
    }
    return true;
  }

  private setFamilyInformationData(data: AddFamilyInformationData, item: IFamilyInformationItem): void {
    if (data === null || data === undefined) {
      return;
    }
    this.systemShape = data.SystemShape;
    item.diameter = data.Diameter;
    item.width = data.Width;
    item.depth = data.Depth;
    item.spacing = data.Spacing;
    item.distFromFittings = data.DistFromFittings;
    item.distFromCoupling = data.DistFromCouplings;
    item.distFromBeam = data.DistFromBeam;
    item.rodDiameter = data.RodDiameter;
    item.errorHangerRodLength = data.ErrHangRodLen;
    item.errorHangerColor = data.ErrHangColor;
    item.noOverride = data.NoOverride;
  }

  //#region Alert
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
}
