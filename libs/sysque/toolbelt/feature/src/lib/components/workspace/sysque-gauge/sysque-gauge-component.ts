/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component } from '@angular/core';

@Component({
  selector: 'sysque-gauge-component',
  templateUrl: './sysque-gauge-component.html',
  styleUrl: './sysque-gauge-component.scss',
})
/**
 * Represents a Sysque Gauge component.
 */
export class SysqueGaugeComponent {
  public rotationValue = 0;
  public componentTitle: string = 'Rotational Insertion';

  /**
   * Updates the rotation value of the gauge component.
   * @param event - The event object containing the new rotation value.
   */
  public updateRotationValue(event: any): void {
    this.rotationValue = event.value;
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
  }
}
