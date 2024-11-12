/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { SysqueNumberBoxVM } from '../../models/sysque-number-box-vm';

@Component({
  selector: 'sysque-number-box-options-line',
  templateUrl: './sysque-number-box-options-line.component.html',
  styleUrls: ['./sysque-number-box-options-line.component.scss']
})
export class SysqueNumberBoxOptionsLineComponent implements OnInit {
  @Input() label: string;
  @Input() numberBoxItems: SysqueNumberBoxVM[];
  @Input() showSpinButtons: boolean;
  @Output() valueChanged: EventEmitter<{ value: number; label: string }> = new EventEmitter<{
    value: number;
    label: string;
  }>();

  public items = [];

  public ngOnInit(): void {
    for (let value of this.numberBoxItems) {
      let unit: string;

      // Determine the unit based on whether it's an angle, metric, or feet
      if (value.isAngle) {
        unit = '0#°';
      } else if (value.isMetric) {
        unit = '0#.#####mm';
      } else if (value.isInFeet) {
        unit = '0#.##### (feet.)';
      } else {
        unit = '0#.#####"';
      }
  
      // Push the item with the calculated unit
      this.items.push({
        label: value.label,
        value: value.value,
        isAngle: value.isAngle || false, // handle optional `isAngle` field
        isMetric: value.isMetric || false, // handle optional `isMetric` field
        unit: unit,
        height: value.height,
        width: value.width,
        disabled: value.disabled,
        minValue: value.minValue
      });
    }
  }

  public onValueChanged($event: number, label: string): void {
    this.valueChanged.emit({ value: $event, label: label });
  }
}
