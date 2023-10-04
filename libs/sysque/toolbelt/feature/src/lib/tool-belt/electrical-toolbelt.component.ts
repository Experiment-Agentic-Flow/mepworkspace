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

  showSysquePopup() {
    const sysquePopupConfig = new SysquePopupConfig();
    const systemOptions = new SystemOptions();
    systemOptions.buttonLabel = 'Create';
    systemOptions.componentTitle = 'Create System';
    sysquePopupConfig.data = systemOptions;
    sysquePopupConfig.component = SysqueSystemOptionsComponent;
    sysquePopupConfig.data = systemOptions;
    sysquePopupConfig.dragEnabled = true;
    sysquePopupConfig.visible = true;
    sysquePopupConfig.width = 493;
    sysquePopupConfig.height = 301;
    sysquePopupConfig.hideOnOutsideClick = false;
    sysquePopupConfig.showCloseButton = true;

  //   this.store.dispatch(ShowSysquePopupAction({ sysquePopupConfig: sysquePopupConfig }));
  // }
}
