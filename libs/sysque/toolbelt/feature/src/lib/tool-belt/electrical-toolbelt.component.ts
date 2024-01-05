import { Component, Inject, Input } from '@angular/core';
import { Store } from '@ngrx/store';
import { ToolGroup } from '../models/tool-item-group';
import { RotationDirection } from '../models/rotation-direction';
import { ShiftAction } from '../models/shift-action';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { createDialog } from '../popup-dialog-factory/popup-dialog.facade';
import { Observable, Subscription } from 'rxjs';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { IToolbeltFacade, TOOLBELT_FACADE_TOKEN } from '../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';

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
  constructor(
    @Inject(TOOLBELT_FACADE_TOKEN) private facade: IToolbeltFacade
    ) {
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
    if (event.itemData.itemName === 'Add Data Parameters') {
      
      const selectionExist = this.facade.sendRequest('SelectionExists');
      event.itemData.items.forEach((x: { disabled: boolean; }) => x.disabled = !selectionExist);
    }
    this.itemName = event.itemData.itemName;
    let sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, event.itemData.itemName);
    if (event.itemData.items == undefined || event.itemData.items.length == 0) {
      this.facade.sendPopupRoutingAction(event.itemData.itemName, sysquePopupConfig.width, sysquePopupConfig.height);
    }
  }
}
