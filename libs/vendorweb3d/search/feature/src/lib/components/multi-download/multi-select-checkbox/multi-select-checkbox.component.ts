import { Component, Output, Input, EventEmitter } from '@angular/core';
import { ValueChangedEvent } from 'devextreme/ui/check_box';

@Component({
  selector: 'mep-multi-select-checkbox',
  templateUrl: './multi-select-checkbox.component.html',
  styleUrl: './multi-select-checkbox.component.scss',
})
export class MultiSelectCheckboxComponent {
  @Input() isChecked: boolean;
  @Output() checkboxChanged = new EventEmitter<boolean>();

  handleCheckboxClick(event: ValueChangedEvent): void {
    this.checkboxChanged.emit(event.value);
  }
}
