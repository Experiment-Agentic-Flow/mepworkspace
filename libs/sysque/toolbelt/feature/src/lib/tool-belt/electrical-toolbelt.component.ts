import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { ToolGroup } from '../models/tool-item-group';
import { RotationDirection } from '../models/rotation-direction';
import { ShiftAction } from '../models/shift-action';
import { sendPopupRoutingAction } from '../+state/toolbelt.actions';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { createDialog } from '../popup-dialog-factory/popup-dialog.facade';
import { Observable, Subscription } from 'rxjs';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';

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
  selectionExists$: Observable<boolean>;
  selectionExists: boolean;
  selectionExistsSubscription: Subscription;
  constructor(public store: Store,
    public messageHandler: DotNetRequestMessageService) {
  }

  emitRotationValue(value: number, direction: RotationDirection): void {
    this.rotationValue = value;
    this.rotationDirection = direction;
    console.log(`Rotation value: ${value} --- Rotation direction: ${direction}`);
  }

  emitShiftValue(shiftAction: ShiftAction) {
    this.shiftAction = shiftAction;
    console.log(`Shift value: ${JSON.stringify(shiftAction)} `);
  }

  showSysquePopup(event: any) {
    console.log(event);
    if (event.itemData.itemName === 'Add Data Parameters') {
      const selectionExist = this.messageHandler.sendRequest('SelectionExists');
      event.itemData.items.forEach((x: { disabled: boolean; }) => x.disabled = !selectionExist);
    }
    this.itemName = event.itemData.itemName;
    let sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, event.itemData.itemName);
    if (event.itemData.items == undefined || event.itemData.items.length == 0) {
      this.store.dispatch(sendPopupRoutingAction({ route: event.itemData.itemName, width: sysquePopupConfig.width, height: sysquePopupConfig.height }));
    }
  }
}
