/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';
import { RotationDirection } from '../models/rotation-direction';

@Component({
  selector: 'sysque-rotate-element',
  templateUrl: './rotate-element.component.html',
  styleUrls: ['./rotate-element.component.scss'],
})
export class RotateElementComponent {
  @Input() emitRotationValue;

  public LEFT = RotationDirection.Left;
  public RIGHT = RotationDirection.Right;
  public rotationValue = 90;

  constructor() {
    this.emitRotationValue = this.emitRotationValue?.bind(this);
  }

  public updateRotationValue(e: any): void {
    this.rotationValue = e.value;
  }

  public emitRotationCommand(direction: RotationDirection): void {
    this.emitRotationValue(this.rotationValue, direction);
  }
}
