import { Component, Input } from '@angular/core';

import { Store } from '@ngrx/store';
import { AboutDialogComponent } from '../about-dialog/about-dialog.component';
import { ToolGroup } from '../models/tool-item-group';
import { RotationDirection } from '../models/rotation-direction';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { AboutInfo } from '../models/about-info';
import { ShiftAction } from '../models/shift-action';
import { ShowSysquePopupAction } from '../+state/toolbelt.actions';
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
  myValue: string = '';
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

  showSysquePopup(event:any) {
    const sysquePopupConfig = new SysquePopupConfig();

    this.myValue = event.itemData.itemName;
    console.log(this.myValue);
    if (this.myValue == "Apply Equipment Details") {
      const systemOptions = new SystemOptions();
      systemOptions.buttonLabel = 'Create';
      systemOptions.componentTitle = 'Create System';
      sysquePopupConfig.component = SysqueSystemOptionsComponent;
      sysquePopupConfig.data = systemOptions;
      sysquePopupConfig.dragEnabled = true;
      sysquePopupConfig.visible = true;
      sysquePopupConfig.width = 493;
      sysquePopupConfig.height = 301;
      sysquePopupConfig.hideOnOutsideClick = false;
      sysquePopupConfig.showCloseButton = true;
    }
else if (this.myValue == "Add Data Parameters") {
    const systemOptions = new SystemOptions();
    systemOptions.buttonLabel = 'Apply';
    systemOptions.componentTitle = 'Rename System';
    sysquePopupConfig.component = SysqueSystemOptionsComponent;
    sysquePopupConfig.data = systemOptions;
    sysquePopupConfig.dragEnabled = true;
    sysquePopupConfig.visible = true;
    sysquePopupConfig.width = 493;
    sysquePopupConfig.height = 301;
    sysquePopupConfig.hideOnOutsideClick = false;
    sysquePopupConfig.showCloseButton = true;
}
else if (this.myValue == "Code Checking") {
  const removeSystem = new RemoveSystem()
    removeSystem.componentTitle = 'Remove System';
    removeSystem.msgSystemName = 'XYZ';
    sysquePopupConfig.component = RemoveSystemComponent;
    sysquePopupConfig.data = removeSystem;
    sysquePopupConfig.dragEnabled = true;
    sysquePopupConfig.visible = true;
    sysquePopupConfig.width = 493;
    sysquePopupConfig.height = 227;
    sysquePopupConfig.hideOnOutsideClick = true;
    sysquePopupConfig.showCloseButton = false;
}

  this.store.dispatch(ShowSysquePopupAction({ sysquePopupConfig: sysquePopupConfig }));
  }
}
