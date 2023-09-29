import { Component, Input } from '@angular/core';

@Component({
  selector: 'hcworkspace-select-system',
  templateUrl: './select-system.component.html',
  styleUrls: ['./select-system.component.scss'],
})
export class SelectSystemComponent {
  @Input() data: any[];
  @Input() disabled: boolean;
  @Input() key:string | null;
  @Input() showClearButton:boolean;
}
