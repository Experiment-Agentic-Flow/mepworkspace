/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, OnInit } from '@angular/core';
import {
  ISysQueGaugeFacade,
  SYSQUE_GAUGE_FACADE_TOKEN,
} from 'libs/sysque/toolbelt/data-access/src/lib/domain/facades-models/sysque-gauge-facade-interface';
import { GlobalConstants } from '../../../constants/global-constants';
import { SysqueElectricalState } from '../../../models/sysque-electrical-state';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { SysQueGaugeReturnCodes } from '../../../models/sysque-gauge-return-codes';

@Component({
  selector: 'sysque-gauge-component',
  templateUrl: './sysque-gauge-component.html',
  styleUrl: './sysque-gauge-component.scss',
})
/**
 * Represents a Sysque Gauge component.
 */
export class SysqueGaugeComponent implements OnInit {
  public state: SysqueElectricalState = new SysqueElectricalState();
  public previousState: SysqueElectricalState = new SysqueElectricalState();
  constructor(@Inject(SYSQUE_GAUGE_FACADE_TOKEN) public sysqueGaugeFacade: ISysQueGaugeFacade) {}

  ngOnInit(): void {
    window.addEventListener(GlobalConstants.STORAGE, this.storageEventListener.bind(this));
    this.sysqueGaugeFacade.initializeSysQueGauge();
  }
  public rotationValue = 0;

  /**
   * Updates the rotation value of the gauge component.
   * @param event - The event object containing the new rotation value.
   */
  public updateRotationValue(event: any): void {
    this.rotationValue = event.value;
    this.sysqueGaugeFacade.rotateSysQueConnect(this.rotationValue.toString());
  }

  /**
   * Handles the click event on the gauge element.
   * Calculates the angle of the click position relative to the gauge element
   * and updates the rotation value accordingly.
   * @param event - The click event.
   */
  public onGaugeClick(event: MouseEvent): void {
    // Get the gauge element reference
    const gaugeElement = event.currentTarget as HTMLElement;

    // Calculate click position relative to the gauge element

    const rect = gaugeElement.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const relativeX = event.clientX - (rect.left + centerX);
    const relativeY = event.clientY - (rect.top + centerY);

    // Step 2: Calculate the angle from the click position
    let angle = Math.atan2(relativeY, relativeX) * (180 / Math.PI);

    // Adjust the angle to match the gauge's starting point
    angle += 180; // Assuming the gauge starts at -135 degrees
    if (angle < 0) {
      angle += 360; // Normalize the angle
    }

    // Clamp the value to the gauge's range
    this.rotationValue = Math.round(angle);
  }

  /**
   * Handles the input change event.
   * @param e - The input change event object.
   */
  public onInputChange(e: any): void {
    this.rotationValue = parseInt(e.event.target.value.slice(0, -1));
    if (this.rotationValue > 360) {
      this.rotationValue = 360;
    }
    this.sysqueGaugeFacade.rotateSysQueConnect(this.rotationValue.toString());
  }

  public async ApplyGaugeValue() {
    var result = (await this.sysqueGaugeFacade.applyGaugeValue()) as Item[];
    this.state = this.previousState = this.sysqueGaugeFacade.getSystemState();
    this.sysqueGaugeFacade.updateLocalStorage("existingFittingList", this.state.fittingList);
    this.state.fittingList = result;
    this.sysqueGaugeFacade.updateSystemState(this.state);
  }

  public storageEventListener(event: StorageEvent): void {
    debugger;
    if (event.key === 'sysQueConnectResult') {
      if (event.newValue === '') {
        return;
      }
      const response = JSON.parse(event.newValue);
      if (response === SysQueGaugeReturnCodes.ResetAll) {
        console.log('SysQueConnectResult: ', response);
        this.state.fittingList = this.previousState.fittingList;
        this.sysqueGaugeFacade.updateSystemState(this.state);
        this.sysqueGaugeFacade.updateLocalStorage("isSysQueConnectOn", false);
      }
      if (response === SysQueGaugeReturnCodes.Reset) {
        console.log('SysQueConnectResultreset: ', response);
       this.sysqueGaugeFacade.updateLocalStorage("isSysQueConnectOn", false);
      }
    }
  }
}
