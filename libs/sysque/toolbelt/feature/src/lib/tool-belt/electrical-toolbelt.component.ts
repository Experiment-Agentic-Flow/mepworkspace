import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { ToolGroup } from '../models/tool-item-group';
import { RotationDirection } from '../models/rotation-direction';
import { ShiftAction } from '../models/shift-action';
import { selectionExistsAction, sendPopupRoutingAction } from '../+state/toolbelt.actions';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { createDialog } from '../popup-dialog-factory/popup-dialog.facade';
import { Observable, Subscription } from 'rxjs';
import { selectSelectionExists } from '../+state/tool-belt.selector';

@Component({
  selector: 'hcworkspace-electrical-toolbelt',
  templateUrl: './electrical-toolbelt.component.html',
  styleUrls: ['./electrical-toolbelt.component.scss'],
})
export class ElectricalToolbeltComponent implements OnInit, OnDestroy{
  @Input() toolItems: ToolGroup[];
  rotationValue: number;
  rotationDirection: RotationDirection;
  shiftAction: ShiftAction;
  infoDialogVisible = false;
  itemName: string;
  selectionExists$: Observable<boolean>;
  selectionExists: boolean;
  selectionExistsSubscription: Subscription;
  constructor(public store: Store) { 
  }

  ngOnInit(): void {
    this.selectionExists$ = this.store.select(selectSelectionExists);
    this.selectionExistsSubscription = this.selectionExists$.subscribe((response) => {
      this.selectionExists = response;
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
    console.log('Step1', event);
    this.store.dispatch(selectionExistsAction());
   // if (event.itemData.itemName === 'Add Data Parameters') {
    
      // this.selectionExists$ = this.store.select(selectSelectionExists);
      // this.selectionExistsSubscription = this.selectionExists$.subscribe((response) => {
      //   console.log('Step2-service response:', response);
      //   event.itemData.items.forEach((x: { disabled: boolean; }) => x.disabled = !response);
      // });
      // this.store.dispatch(selectionExistsAction());
    //}
    console.log('Step3', event);
    this.itemName = event.itemData.itemName;
    let sysquePopupConfig = new SysquePopupConfig();
    let dialog = createDialog(sysquePopupConfig, event.itemData.itemName);
    this.store.dispatch(sendPopupRoutingAction({ route: event.itemData.itemName, width: sysquePopupConfig.width, height: sysquePopupConfig.height }));
    console.log('Step4', 'success');
    console.log('Step5', this.selectionExists);
  }

  ngOnDestroy(): void {
    if (this.selectionExistsSubscription) {
      this.selectionExistsSubscription.unsubscribe();
    }
  }

}
