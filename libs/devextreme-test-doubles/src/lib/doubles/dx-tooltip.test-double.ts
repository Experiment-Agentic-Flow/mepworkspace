import { Component, Input } from "@angular/core";

@Component({ selector: 'dx-tooltip', template: '' })
export class DxTooltipTestDoubleComponent {
  @Input() width;
  @Input() target;
  @Input() position;
  @Input() visible;
  @Input() closeOnOutsideClick;
}
