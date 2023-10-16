import { Component, Input } from '@angular/core';
import { Store } from '@ngrx/store';
import { ToolGroup } from '../models/tool-item-group';
import { RotationDirection } from '../models/rotation-direction';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { ShiftAction } from '../models/shift-action';
import { ShowSysquePopupAction } from '../+state/toolbelt.actions';
import { createDialog } from '../popup-dialog-factory/popup-dialog.facade';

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
  itemName: string;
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
    this.itemName = event.itemData.itemName;
    let sysquePopupConfig = new SysquePopupConfig();

    let dialog = createDialog(sysquePopupConfig, this.itemName);
    console.log(this.itemName);
    console.log(dialog);
    if (dialog === null) {
      return;
    }
    this.store.dispatch(ShowSysquePopupAction({ sysquePopupConfig: sysquePopupConfig }));
  }
}
