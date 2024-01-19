/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ApplyIdComponent } from '../components/detailing/apply-id/apply-id.component';
import { ImportScheduleComponent } from '../components/tools/import-schedule/import-schedule.component';
import { AboutDialogComponent } from '../components/workspace/about-dialog/about-dialog.component';
import { ApplyPanelDataComponent } from '../components/detailing/apply-panel-data/apply-panel-data.component';
import { ConfigurationLocationComponent } from '../components/workspace/configuration-location/configuration-location.component';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { RemoveSystemComponent } from '../remove-system/remove-system.component';
import { SysqueSystemOptionsComponent } from '../sysque-system-options/sysque-system-options.component';
import { AboutDialogCreator, CreateSystemDialogCreator, RemoveSystemDialogCreator, RenameSystemDialogCreator, ImportScheduleDialogCreator, PopupDialogCreator, ConfigurationLocationDialogCreator, PanelDataDialogCreator, ApplyConduitIdDialogCreator, ApplyEquipmentIdDialogCreator, ElectricalSettingsDialogCreator, AnnotationSettingsDialogCreator } from './popup-dialog.creator';
import { ElectricalSettingsComponent } from '../components/tools/electrical-settings/electrical-settings.component';
import { AnnottationSettingsComponent } from '../components/workspace/annotation-settings/annotation-settings.component';


describe('PopupDialogCreator', () => {
  let aboutDialogCreator: PopupDialogCreator;
  let importScheduleDialogCreator: PopupDialogCreator;
  let sysquePopupConfig: SysquePopupConfig;
  let createSystemDialogCreator: PopupDialogCreator;
  let renameSystemDialogCreator: PopupDialogCreator;
  let removeSystemDialogCreator: PopupDialogCreator;
  let configurationLocationDialogCreator: PopupDialogCreator;
  let panelDataDialogCreator: PopupDialogCreator;
  let applyConduitIdDialogCreator: PopupDialogCreator;
  let applyEquipmentIdDialogCreator: PopupDialogCreator;
  let placeCouplingDialogCreator: PopupDialogCreator;
  let convertSystemDialogCreator: PopupDialogCreator;
  let addFittingsDialogCreator: PopupDialogCreator;
  let electricalSettingsDialogCreator: PopupDialogCreator;
  let annotationSettingsDialogCreator: PopupDialogCreator;

  beforeEach(() => {
    aboutDialogCreator = new AboutDialogCreator();
    importScheduleDialogCreator = new ImportScheduleDialogCreator();
    createSystemDialogCreator = new CreateSystemDialogCreator();
    renameSystemDialogCreator = new RenameSystemDialogCreator();
    removeSystemDialogCreator = new RemoveSystemDialogCreator();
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
    expect(sysquePopupConfig.component).toEqual(SysqueSystemOptionsComponent);
  });

  it('should create an instance of ConfigurationLocationDialog', () => {
    configurationLocationDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(ConfigurationLocationComponent);
  });

  it('should create an instance of RenameSystemDialog', () => {
    renameSystemDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(SysqueSystemOptionsComponent);
  });

  it('should create an instance of RemoveSystemDialog', () => {
    removeSystemDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.component).toEqual(RemoveSystemComponent);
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
    expect(sysquePopupConfig.component).toEqual(AnnottationSettingsComponent);
  });

  it('should set the correct properties for SysquePopupConfig', () => {
    aboutDialogCreator.createDialog(sysquePopupConfig);
    expect(sysquePopupConfig.dragEnabled).toEqual(true);
    expect(sysquePopupConfig.visible).toEqual(true);
    expect(sysquePopupConfig.width).toEqual(700);
    expect(sysquePopupConfig.height).toEqual(570);
    expect(sysquePopupConfig.componentTitle).toEqual('');
    expect(sysquePopupConfig.hideOnOutsideClick).toEqual(false);
    expect(sysquePopupConfig.showCloseButton).toEqual(true);
  });
});