import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ValueChangedEvent } from 'devextreme/ui/switch';

@Component({
  selector: 'mep-toggle-button',
  templateUrl: './toggle-button.component.html',
  styleUrls: ['./toggle-button.component.scss'],
  standalone: false,
})
export class ToggleButtonComponent {
  @Input() isDisabled = false;
  @Input() value: boolean;
  @Input() labelValue: string;
  @Output() valueChanged = new EventEmitter<{
    value?: boolean;
  }>();
  @Output() toggleClick = new EventEmitter<object>();

  switchValueChanged(event: ValueChangedEvent) {
    this.valueChanged.emit(event);
  }

  onClick(e) {
    this.toggleClick.emit(e);
  }
}
