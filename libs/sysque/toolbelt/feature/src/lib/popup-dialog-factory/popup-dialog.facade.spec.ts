/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createDialog } from './popup-dialog.facade';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { PopupDialog } from './popup-dialog.interface';
import { GlobalConstants } from '../constants/global-constants';

describe('createDialog', () => {
  let sysquePopupConfig: SysquePopupConfig;

  beforeEach(() => {
    sysquePopupConfig = {} as SysquePopupConfig;
  });

  it('should create an instance of AboutDialog', () => {
    const dialogName = GlobalConstants.ABOUT_ELECTRICAL_NAME_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of ImportScheduleDialog', () => {
    const dialogName = GlobalConstants.IMPORT_SCHEDULE_NAME_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of CreateSystemDialog', () => {
    const dialogName = GlobalConstants.CREATE_SYSTEM_NAME_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of RenameSystemDialog', () => {
    const dialogName = GlobalConstants.RENAME_SYSTEM_NAME_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of DuplicateSystemDialog', () => {
    const dialogName = GlobalConstants.DUPLICATE_SYSTEM_NAME_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of DuplicateSystemDialog', () => {
    const dialogName = GlobalConstants.DUPLICATE_SYSTEM_NAME_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of DeleteSystemCategoryDialog', () => {
    const dialogName = GlobalConstants.DELETE_SYSTEM_NAME_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of ConfigurationLocationDialog', () => {
    const dialogName = GlobalConstants.CONFIGURATION_LOCATION_NAME_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });
  
  it('should create an instance of ApplyConduitIdDialog', () => {
    const dialogName = GlobalConstants.APPLY_CONDUIT_ID_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of ApplyEquipmentIdDialog', () => {
    const dialogName = GlobalConstants.APPLY_EQUIPMENT_ID_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of PanelDataDialog', () => {
    const dialogName = GlobalConstants.APPLY_PANEL_DATA_NAME_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of PlaceCouplingDialog', () => {
    const dialogName = GlobalConstants.PLACE_COUPLING_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of ConvertSystemDialog', () => {
    const dialogName = GlobalConstants.CONVERT_SYSTEM_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of AddFittingsDialog', () => {
    const dialogName = GlobalConstants.ADD_FITTING_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of ElectricalSettingsDialog', () => {
    const dialogName = GlobalConstants.ELECTRICAL_SETTINGS_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of AnnotationSettingsDialog', () => {
    const dialogName = GlobalConstants.ANNOTATION_SETTINGS_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of cable tray AddFamilyInformationDialog', () => {
    const dialogName = GlobalConstants.CABLE_TRAY_FAMILY_INFORMATION_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of conduit AddFamilyInformationDialog', () => {
    const dialogName = GlobalConstants.CONDUIT_FAMILY_INFORMATION_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of junction box AddFamilyInformationDialog', () => {
    const dialogName = GlobalConstants.JUNCTION_BOX_FAMILY_INFORMATION_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of field fab AddFamilyInformationDialog', () => {
    const dialogName = GlobalConstants.FIELD_FAB_FAMILY_INFORMATION_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of hand and machine bend AddFamilyInformationDialog', () => {
    const dialogName = GlobalConstants.HAND_AND_MACHINE_BEND_FAMILY_INFORMATION_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of kick hand and machine bend AddFamilyInformationDialog', () => {
    const dialogName = GlobalConstants.KICK_HAND_AND_MACHINE_BEND_FAMILY_INFORMATION_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of user custom content AddFamilyInformationDialog', () => {
    const dialogName = GlobalConstants.USER_CUSTOM_CONTENT_FAMILY_INFORMATION_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of DeviceEquipmentFamilyInformationDialog', () => {
    const dialogName = GlobalConstants.APPLY_EQUIPMENT_DETAILS;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of HangerSpecificationFamilyInformationDialog', () => {
    const dialogName = GlobalConstants.HANGER_SPECIFICATION_FAMILY_INFORMATION_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should return null for an unknown dialog name', () => {
    const dialogName = 'Unknown Dialog Name';
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).toBeNull();
  });

  it('should return null for an project dialog name', () => {
    const dialogName = GlobalConstants.PROJECT_DATA_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of ImportSystemsDialog', () => {
    const dialogName = GlobalConstants.IMPORT_SYSTEMS_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of FittingPrioritizationDialog', () => {
    const dialogName = GlobalConstants.CHANGE_PRIORITY_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    
    expect(popupDialog).not.toBeNull();
  });

  it('should create an instance of SysQue Gauge Dialog', () => {
    const dialogName = GlobalConstants.SYSQUE_GAUGE_DIALOG;
    const popupDialog: PopupDialog = createDialog(sysquePopupConfig, dialogName);
    
    expect(popupDialog).not.toBeNull();
  });
});