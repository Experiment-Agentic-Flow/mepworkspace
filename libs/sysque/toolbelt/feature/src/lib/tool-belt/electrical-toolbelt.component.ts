import { Component, Input } from '@angular/core';
import { Store } from '@ngrx/store';
import { AboutDialogComponent } from '../about-dialog/about-dialog.component';
import { ToolGroup } from '../models/tool-item-group';
import { RotationDirection } from '../models/rotation-direction';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { AboutInfo } from '../models/about-info';
import { ShiftAction } from '../models/shift-action';
import { ShowSysquePopupAction } from '../+state/toolbelt.actions';
import { ImportScheduleInfo } from '../models/import-schedule-model';
import { ImportScheduleComponent } from '../import-schedule/import-schedule.component';
import { SysqueSystemOptionsComponent } from '../sysque-system-options/sysque-system-options.component';
import { SystemOptions } from '../models/system-options';
import { RemoveSystemComponent } from '../remove-system/remove-system.component';
import { RemoveSystem } from '../models/remove-system';

@Component({
  selector: 'hcworkspace-electrical-toolbelt',
  templateUrl: './electrical-toolbelt.component.html',
  styleUrls: ['./electrical-toolbelt.component.scss'],
})
export class ElectricalToolbeltComponent {
  @Input() toolItems: ToolGroup[];
  rotationValue: number;
  rotationDirection: RotationDirection;
  shiftAction: ShiftAction;
  infoDialogVisible = false;
  myValue: string;
  constructor(private store: Store) { }

  emitRotationValue(value: number, direction: RotationDirection): void {
    //todo
    this.rotationValue = value;
    this.rotationDirection = direction;
    console.log(`Rotation value: ${value} --- Rotation direction: ${direction}`);
  }

  emitShiftValue(shiftAction: ShiftAction) {
    //todo
    this.shiftAction = shiftAction;
    console.log(`Shift value: ${JSON.stringify(shiftAction)} `);
  }

  showSysquePopup(event: any) {
    this.myValue = event.itemData.itemName;
    console.log(this.myValue);
    let sysquePopupConfig = new SysquePopupConfig();
    switch (this.myValue) {
      case "About Electrical":
        {
          this.createAboutSysQueDialog(sysquePopupConfig);
          break;
        }
      case "Import Schedule":
        {
          this.createImportScheduleDialog(sysquePopupConfig);
          break;
        }
      case "Apply Equipment Details": //Create System
        {
          this.createSystemCreateDialog(sysquePopupConfig);
          break;
        }
      case "Add Data Parameters": //Rename System
        {
          this.createRenameSystemDialog(sysquePopupConfig);
          break;
        }
      case "Code Checking": //Remove System
        {
          this.createRemoveSystemDialog(sysquePopupConfig);
          break;
        }
    }

    this.store.dispatch(ShowSysquePopupAction({ sysquePopupConfig: sysquePopupConfig }));
  }

  createImportScheduleDialog(sysquePopupConfig: SysquePopupConfig): any {
    sysquePopupConfig.component = ImportScheduleComponent;
    sysquePopupConfig.data = new ImportScheduleInfo();
    (sysquePopupConfig.data as ImportScheduleInfo).scheduleName = "Schedule name";
    (sysquePopupConfig.data as ImportScheduleInfo).buttonName = "Import";
    sysquePopupConfig.dragEnabled = true;
    sysquePopupConfig.visible = true;
    sysquePopupConfig.width = 493;
    sysquePopupConfig.height = 298;
    sysquePopupConfig.componentTitle = "Import Schedule";
    sysquePopupConfig.hideOnOutsideClick = false;
    sysquePopupConfig.showCloseButton = true;

    return sysquePopupConfig;
  }

  createAboutSysQueDialog(sysquePopupConfig: SysquePopupConfig): any {
    sysquePopupConfig.component = AboutDialogComponent;
    sysquePopupConfig.data = new AboutInfo();
    (sysquePopupConfig.data as AboutInfo).companyName = "Trimble Inc";
    (sysquePopupConfig.data as AboutInfo).productName = "SysQue Electrical";
    (sysquePopupConfig.data as AboutInfo).version = "1.0.2";
    (sysquePopupConfig.data as AboutInfo).copyrights = "� Copyright 2023, Trimble Inc.";
    (sysquePopupConfig.data as AboutInfo).useremail = "dummyuser@trimble.com";
    sysquePopupConfig.dragEnabled = true;
    sysquePopupConfig.visible = true;
    sysquePopupConfig.width = 700;
    sysquePopupConfig.height = 700;
    sysquePopupConfig.componentTitle = "SysQue Electrical";
    sysquePopupConfig.hideOnOutsideClick = false;
    sysquePopupConfig.showCloseButton = true;

    return sysquePopupConfig;
  }

  createSystemCreateDialog(sysquePopupConfig: SysquePopupConfig): any {
    sysquePopupConfig.component = SysqueSystemOptionsComponent;
    const systemOptions = new SystemOptions();
    systemOptions.buttonLabel = 'Create';
    //systemOptions.componentTitle = 'Create System';
    sysquePopupConfig.data = systemOptions;
    sysquePopupConfig.dragEnabled = true;
    sysquePopupConfig.visible = true;
    sysquePopupConfig.width = 493;
    sysquePopupConfig.height = 331;
    sysquePopupConfig.componentTitle = "Create System";
    sysquePopupConfig.hideOnOutsideClick = false;
    sysquePopupConfig.showCloseButton = true;

    return sysquePopupConfig;
  }

  createRenameSystemDialog(sysquePopupConfig: SysquePopupConfig): any {
    sysquePopupConfig.component = SysqueSystemOptionsComponent;
    const systemOptions = new SystemOptions();
    systemOptions.buttonLabel = 'Apply';
    //systemOptions.componentTitle = 'Rename System';
    sysquePopupConfig.data = systemOptions;
    sysquePopupConfig.dragEnabled = true;
    sysquePopupConfig.visible = true;
    sysquePopupConfig.width = 493;
    sysquePopupConfig.height = 331;
    sysquePopupConfig.componentTitle = "Rename System";
    sysquePopupConfig.hideOnOutsideClick = false;
    sysquePopupConfig.showCloseButton = true;

    return sysquePopupConfig;
  }

  createRemoveSystemDialog(sysquePopupConfig: SysquePopupConfig): any {
    sysquePopupConfig.component = RemoveSystemComponent;
    const removeSystem = new RemoveSystem()
    //removeSystem.componentTitle = 'Remove System';
    removeSystem.msgSystemName = 'XYZ';
    sysquePopupConfig.data = removeSystem;
    sysquePopupConfig.dragEnabled = true;
    sysquePopupConfig.visible = true;
    sysquePopupConfig.width = 493;
    sysquePopupConfig.height = 267;
    sysquePopupConfig.componentTitle = "Remove System";
    sysquePopupConfig.hideOnOutsideClick = true;
    sysquePopupConfig.showCloseButton = false;

    return sysquePopupConfig;
  }
}
