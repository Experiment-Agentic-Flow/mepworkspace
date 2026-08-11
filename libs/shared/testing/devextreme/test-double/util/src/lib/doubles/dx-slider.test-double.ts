import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dx-slider',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxSliderTestDoubleComponent {
  @Input() min: any;
  @Input() max: any;
  @Input() value: any;
  @Input() rtlEnabled: any;
}
