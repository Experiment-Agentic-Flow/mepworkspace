import { Component, Output, Input, EventEmitter } from '@angular/core';
import { ValueChangedEvent } from 'devextreme/ui/check_box';

@Component({
  selector: 'mep-multi-select-checkbox',
  templateUrl: './multi-select-checkbox.component.html',
  styleUrl: './multi-select-checkbox.component.scss',
  standalone: false
})
export class MultiSelectCheckboxComponent {
  @Input() selectionState: boolean | null; // false - unchecked, true - checked, null - indeterminate
  @Output() checkboxChanged = new EventEmitter<boolean>();

  handleCheckboxClick(event: ValueChangedEvent): void {
    this.checkboxChanged.emit(event.value);
  }
}
