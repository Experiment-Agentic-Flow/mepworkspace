import { Component, Input } from '@angular/core';

@Component({
  selector: 'dx-slider',
  template: '',
  standalone: false,
})
export class DxSliderTestDoubleComponent {
  @Input() min: any;
  @Input() max: any;
  @Input() value: any;
  @Input() rtlEnabled: any;
}
