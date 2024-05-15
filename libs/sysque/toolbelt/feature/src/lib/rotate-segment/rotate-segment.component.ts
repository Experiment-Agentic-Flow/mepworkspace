/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';
import { RotationDirection } from '../models/rotation-direction';

@Component({
  selector: 'sysque-rotate-segment',
  templateUrl: './rotate-segment.component.html',
  styleUrls: ['./rotate-segment.component.scss'],
})
export class RotateSegmentComponent {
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
