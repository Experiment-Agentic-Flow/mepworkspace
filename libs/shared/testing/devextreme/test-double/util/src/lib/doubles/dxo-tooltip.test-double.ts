import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dxo-tooltip',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoTooltipTestDoubleComponent {
  @Input() enabled: any;
  @Input() format: any;
}
