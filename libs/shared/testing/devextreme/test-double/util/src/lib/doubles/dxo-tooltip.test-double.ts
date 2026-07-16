import { Component, Input } from '@angular/core';

@Component({
  selector: 'dxo-tooltip',
  template: '',
  standalone: false,
})
export class DxoTooltipTestDoubleComponent {
  @Input() enabled: any;
  @Input() format: any;
}
