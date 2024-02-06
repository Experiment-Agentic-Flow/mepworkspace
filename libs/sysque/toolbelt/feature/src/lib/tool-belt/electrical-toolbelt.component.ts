import { Component, Inject, Input, OnInit } from '@angular/core';
import { ToolGroup } from '../models/tool-item-group';
import { RotationDirection } from '../models/rotation-direction';
import { ShiftAction } from '../models/shift-action';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { createDialog } from '../popup-dialog-factory/popup-dialog.facade';
import { Observable, Subscription } from 'rxjs';
import {
  IToolbeltFacade,
  TOOLBELT_FACADE_TOKEN,
} from '../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { SysqueElectricalState } from '../models/sysque-electrical-state';
import { GlobalConstants } from '../constants/global-constants';
import { BooleanInput } from '@angular/cdk/coercion';
import { BooleanObject } from '../models/boolean-object';

@Component({
  selector: 'sysque-electrical-toolbelt',
  templateUrl: './electrical-toolbelt.component.html',
  styleUrls: ['./electrical-toolbelt.component.scss'],
})
export class ElectricalToolbeltComponent implements OnInit {
  @Input() toolItems: ToolGroup[];
  rotationValue: number;
  rotationDirection: RotationDirection;
  shiftAction: ShiftAction;
  infoDialogVisible = false;
  itemName: string;
  selectionExists$: Observable<boolean>;
  selectionExists: boolean;
  selectionExistsSubscription: Subscription;
  processStatus: boolean;
  processStatus$: Observable<BooleanObject>;
  dockedState = new SysqueElectricalState();
  selectedCategory: string = '';
  constructor(@Inject(TOOLBELT_FACADE_TOKEN) private facade: IToolbeltFacade) {}
  ngOnInit(): void {
    debugger;
    this.facade.getProcessStatus();
    this.processStatus$ = this.facade.selectProcessFitting();
    console.log(this.processStatus$);
    this.dockedState = this.facade.getLocalStorage(GlobalConstants.DOCKED_SYSTEM_STATE)??new SysqueElectricalState();
    this.processStatus$.subscribe((response) => {
      console.log(response);
      this.processStatus = response.value;
      this.dockedState.onlyFittingProcess = response.value;
      this.facade.updateLocalStorage(GlobalConstants.DOCKED_SYSTEM_STATE, this.dockedState);
    });
  }

  onProcessToggleChange(event: any) {
    debugger;
    this.dockedState = this.facade.getLocalStorage(GlobalConstants.DOCKED_SYSTEM_STATE);
    if (this.dockedState.selectedCategory == '') {
      this.selectedCategory = 'Conduit';
    } else {
      this.selectedCategory = this.dockedState.selectedCategory;
    }
    this.facade.updateOnlyFitting(this.selectedCategory, event[1] as boolean);

    this.facade.selectOnlyUpdatedFitting().subscribe((response) => {
      console.log(response);
      console.log(response);
      this.dockedState.onlyFittingProcess = response.value;
      this.facade.updateLocalStorage(GlobalConstants.DOCKED_SYSTEM_STATE, this.dockedState);
    });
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
      event.itemData.items.forEach((x: { disabled: boolean }) => (x.disabled = !selectionExist));
    }
    this.itemName = event.itemData.itemName;
    let sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, event.itemData.itemName);
    if (event.itemData.items == undefined || event.itemData.items.length == 0) {
      this.facade.sendPopupRoutingAction(event.itemData.itemName, sysquePopupConfig.width, sysquePopupConfig.height);
    }
  }
}
