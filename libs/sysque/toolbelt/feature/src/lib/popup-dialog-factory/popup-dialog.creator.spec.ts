/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ApplyIdComponent } from '../components/detailing/apply-id/apply-id.component';
import { ImportScheduleComponent } from '../components/tools/import-schedule/import-schedule.component';
import { AboutDialogComponent } from '../components/workspace/about-dialog/about-dialog.component';
import { ApplyPanelDataComponent } from '../components/detailing/apply-panel-data/apply-panel-data.component';
import { ConfigurationLocationComponent } from '../components/workspace/configuration-location/configuration-location.component';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { DeleteSystemCategoryComponent } from '../delete-system-category/delete-system-category.component';
import { SysqueSystemCategoryOptionsComponent } from '../sysque-system-category-options/sysque-system-category-options.component';
import {
  AboutDialogCreator,
  CreateSystemCategoryDialogCreator,
  DeleteSystemCategoryDialogCreator,
  RenameSystemCategoryDialogCreator,
  ImportScheduleDialogCreator,
  PopupDialogCreator,
  ConfigurationLocationDialogCreator,
  PanelDataDialogCreator,
  ApplyConduitIdDialogCreator,
  ApplyEquipmentIdDialogCreator,
  ElectricalSettingsDialogCreator,
  AnnotationSettingsDialogCreator,
  CableTrayFamilyInformationDialogCreator,
  ConduitFamilyInformationDialogCreator,
  ProjectDataDialogCreator,
  ImportSystemsDialogCreator,
  DuplicateSystemCategoryDialogCreator,
  JunctionBoxFamilyInformationDialogCreator,
  FittingPrioritizationDialogCreator,
  FieldFabFamilyInformationDialogCreator,
  HandAndMachineBendFamilyInformationDialogCreator,
  SysQueGaugeDialogCreator,
  KickHandAndMachineBendFamilyInformationDialogCreator,
  UserCustomContentFamilyInformationDialogCreator,
  DeviceEquipmentFamilyInformationDialogCreator,
  HangerSpecificationFamilyInformationDialogCreator
} from './popup-dialog.creator';
import { ElectricalSettingsComponent } from '../components/tools/electrical-settings/electrical-settings.component';
import { AnnotationSettingsComponent } from '../components/workspace/annotation-settings/annotation-settings.component';
import { ProjectDataComponent } from '../components/add-family-information/project-data/project-data-component';
import { ImportSystemsComponent } from '../components/import-systems/import-systems.component';
import { CableTrayFamilyInformation } from '../components/add-family-information/cable-tray-family-information/cable-tray-family-information.component';
import { ConduitFamilyInformation } from '../components/add-family-information/conduit-family-information/conduit-family-information.component';
import { JunctionBoxFamilyInformation } from '../components/add-family-information/junction-box-family-information/junction-box-family-information.component';
import { FittingPrioritizationComponent } from '../components/fitting-prioritization/fitting-prioritization.component';
import { FieldFabFamilyInformation } from '../components/add-family-information/field-fab-family-information/field-fab-family-information.component';
import { HandAndMachineBendFamilyInformation } from '../components/add-family-information/hand-and-machine-bend-family-information/hand-and-machine-bend-family-information.component';
import { SysqueGaugeComponent } from '../components/workspace/sysque-gauge/sysque-gauge-component';
import { KickHandAndMachineBendFamilyInformation } from '../components/add-family-information/kick-hand-and-machine-bend-family-information/kick-hand-and-machine-bend-family-information.component';
import { UserCustomContentFamilyInformation } from '../components/add-family-information/user-custom-content-family-information/user-custom-content-family-information.component';
import { DeviceEquipmentFamilyInformation } from '../components/add-family-information/device-equipment-family-information/device-equipment-family-information.component';

describe('PopupDialogCreator', () => {
  let aboutDialogCreator: PopupDialogCreator;
  let importScheduleDialogCreator: PopupDialogCreator;
  let sysquePopupConfig: SysquePopupConfig;
  let createSystemDialogCreator: PopupDialogCreator;
  let renameSystemDialogCreator: PopupDialogCreator;
  let deleteSystemCategoryDialogCreator: PopupDialogCreator;
  let configurationLocationDialogCreator: PopupDialogCreator;
  let panelDataDialogCreator: PopupDialogCreator;
  let applyConduitIdDialogCreator: PopupDialogCreator;
  let applyEquipmentIdDialogCreator: PopupDialogCreator;
  let placeCouplingDialogCreator: PopupDialogCreator;
  let convertSystemDialogCreator: PopupDialogCreator;
  let addFittingsDialogCreator: PopupDialogCreator;
  let electricalSettingsDialogCreator: PopupDialogCreator;
  let annotationSettingsDialogCreator: PopupDialogCreator;
  let cableTrayFamilyInformationDialogCreator: CableTrayFamilyInformationDialogCreator;
  let conduitFamilyInformationDialogCreator: ConduitFamilyInformationDialogCreator;
  let junctionBoxFamilyInformationDialogCreator: ConduitFamilyInformationDialogCreator;
  let fieldFabFamilyInformationDialogCreator: FieldFabFamilyInformationDialogCreator;
  let handAndMachineBendFamilyInformationDialogCreator: HandAndMachineBendFamilyInformationDialogCreator;
  let kickHandAndMachineBendFamilyInformationDialogCreator: KickHandAndMachineBendFamilyInformationDialogCreator;
  let userCustomContentInformationDialogCreator: UserCustomContentFamilyInformationDialogCreator;
  let projectDataDialogCreator: ProjectDataDialogCreator;
  let importSystemsDialogCreator: ImportSystemsDialogCreator;
  let duplicateSystemDialogCreator: PopupDialogCreator;
  let fittingPrioritizationDialogCreator: FittingPrioritizationDialogCreator;
  let sysQueGaugeDialogCreator: SysQueGaugeDialogCreator;
  let deviceEquipmentFamilyInformationDialogCreator: DeviceEquipmentFamilyInformationDialogCreator;
  let hangerSpecificationFamilyInformationDialogCreator: HangerSpecificationFamilyInformationDialogCreator;

  beforeEach(() => {
    aboutDialogCreator = new AboutDialogCreator();
    importScheduleDialogCreator = new ImportScheduleDialogCreator();
    createSystemDialogCreator = new CreateSystemCategoryDialogCreator();
    renameSystemDialogCreator = new RenameSystemCategoryDialogCreator();
    deleteSystemCategoryDialogCreator = new DeleteSystemCategoryDialogCreator();
    configurationLocationDialogCreator = new ConfigurationLocationDialogCreator();
    panelDataDialogCreator = new PanelDataDialogCreator();
    applyConduitIdDialogCreator = new ApplyConduitIdDialogCreator();
    applyEquipmentIdDialogCreator = new ApplyEquipmentIdDialogCreator();
    placeCouplingDialogCreator = new ApplyEquipmentIdDialogCreator();
    convertSystemDialogCreator = new ApplyEquipmentIdDialogCreator();
    addFittingsDialogCreator = new ApplyEquipmentIdDialogCreator();
    sysquePopupConfig = {} as SysquePopupConfig;
    electricalSettingsDialogCreator = new ElectricalSettingsDialogCreator();
    annotationSettingsDialogCreator = new AnnotationSettingsDialogCreator();
    cableTrayFamilyInformationDialogCreator = new CableTrayFamilyInformationDialogCreator();
    conduitFamilyInformationDialogCreator = new ConduitFamilyInformationDialogCreator();
    junctionBoxFamilyInformationDialogCreator = new JunctionBoxFamilyInformationDialogCreator();
    fieldFabFamilyInformationDialogCreator = new FieldFabFamilyInformationDialogCreator();
    handAndMachineBendFamilyInformationDialogCreator = new HandAndMachineBendFamilyInformationDialogCreator();
    kickHandAndMachineBendFamilyInformationDialogCreator = new KickHandAndMachineBendFamilyInformationDialogCreator();
    userCustomContentInformationDialogCreator = new UserCustomContentFamilyInformationDialogCreator();
    deviceEquipmentFamilyInformationDialogCreator = new DeviceEquipmentFamilyInformationDialogCreator();
    handAndMachineBendFamilyInformationDialogCreator = new HandAndMachineBendFamilyInformationDialogCreator();
    projectDataDialogCreator = new ProjectDataDialogCreator();
    importSystemsDialogCreator = new ImportSystemsDialogCreator();
    duplicateSystemDialogCreator = new DuplicateSystemCategoryDialogCreator();
    fittingPrioritizationDialogCreator = new FittingPrioritizationDialogCreator();
    sysQueGaugeDialogCreator = new SysQueGaugeDialogCreator();
  });

  it('should create an instance of AboutDialog', () => {
    aboutDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(AboutDialogComponent);
  });

  it('should create an instance of ImportScheduleDialog', () => {
    importScheduleDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(ImportScheduleComponent);
  });

  it('should create an instance of CreateSystemDialog', () => {
    createSystemDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(SysqueSystemCategoryOptionsComponent);
  });

  it('should create an instance of ConfigurationLocationDialog', () => {
    configurationLocationDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(ConfigurationLocationComponent);
  });

  it('should create an instance of RenameSystemDialog', () => {
    renameSystemDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(SysqueSystemCategoryOptionsComponent);
  });

  it('should create an instance of DeleteSystemCategoryDialog', () => {
    deleteSystemCategoryDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(DeleteSystemCategoryComponent);
  });

  it('should create an instance of DuplicateSystemDialog', () => {
    duplicateSystemDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(SysqueSystemCategoryOptionsComponent);
  });

  it('should create an instance of DuplicateSystemDialog', () => {
    duplicateSystemDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(SysqueSystemCategoryOptionsComponent);
  });

  it('should create an instance of PanelDataDialog', () => {
    panelDataDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(ApplyPanelDataComponent);
  });

  it('should create an instance of ApplyConduitIdDialog', () => {
    applyConduitIdDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(ApplyIdComponent);
  });

  it('should create an instance of ApplyEquipmentIdDialog', () => {
    applyEquipmentIdDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(ApplyIdComponent);
  });

  it('should create an instance of PlaceCouplingDialog', () => {
    placeCouplingDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(ApplyIdComponent);
  });

  it('should create an instance of ConvertSystemDialog', () => {
    convertSystemDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(ApplyIdComponent);
  });

  it('should create an instance of AddFittingsDialog', () => {
    addFittingsDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(ApplyIdComponent);
  });

  it('should create an instance of SysQue Settings Dialog', () => {
    electricalSettingsDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(ElectricalSettingsComponent);
  });

  it('should create an instance of Annotation Settings Dialog', () => {
    annotationSettingsDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(AnnotationSettingsComponent);
  });

  it('should create an instance of Cable Tray Family Information Dialog', () => {
    cableTrayFamilyInformationDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(CableTrayFamilyInformation);
  });

  it('should create an instance of Conduit Family Information Dialog', () => {
    conduitFamilyInformationDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(ConduitFamilyInformation);
  });

  it('should create an instance of Junction Box Family Information Dialog', () => {
    junctionBoxFamilyInformationDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(JunctionBoxFamilyInformation);
  });

  it('should create an instance of Field Fab Family Information Dialog', () => {
    fieldFabFamilyInformationDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(FieldFabFamilyInformation);
  });

  it('should create an instance of Hand And Machine Bend Family Information Dialog', () => {
    handAndMachineBendFamilyInformationDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(HandAndMachineBendFamilyInformation);
  });

  it('should create an instance of Kick Hand And Machine Bend Family Information Dialog', () => {
    kickHandAndMachineBendFamilyInformationDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(KickHandAndMachineBendFamilyInformation);
  });

  it('should create an instance of User Custom Content Family Information Dialog', () => {
    userCustomContentInformationDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(UserCustomContentFamilyInformation);
  });

  it('should create an instance of Device Equipment Family Information Dialog', () => {
    deviceEquipmentFamilyInformationDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(DeviceEquipmentFamilyInformation);
  });

  it('should create an instance of Hanger Specification Family Information Dialog', () => {
    handAndMachineBendFamilyInformationDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(HandAndMachineBendFamilyInformation);
  });

  it('should set the correct properties for SysquePopupConfig', () => {
    aboutDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.width).toEqual(650);
    expect(sysquePopupConfig.height).toEqual(515);
    expect(sysquePopupConfig.componentTitle).toEqual('');
  });

  it('should create an instance of Add New Specification Dialog', () => {
    projectDataDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(ProjectDataComponent);
  });

  it('should create an instance of Import Systems Dialog', () => {
    importSystemsDialogCreator.createDialog(sysquePopupConfig);

    expect(sysquePopupConfig.component).toEqual(ImportSystemsComponent);
  });

  it('should create an instance of Fitting Prioritization Dialog', () => {
    fittingPrioritizationDialogCreator.createDialog(sysquePopupConfig);

    expect(sysquePopupConfig.component).toEqual(FittingPrioritizationComponent);
  });

  it('should create an instance of SysQueGaugeDialog', () => {
    sysQueGaugeDialogCreator.createDialog(sysquePopupConfig);    
    expect(sysquePopupConfig.component).toEqual(SysqueGaugeComponent);
  });
});
