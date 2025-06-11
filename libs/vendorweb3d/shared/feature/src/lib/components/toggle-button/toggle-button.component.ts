import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ToggleButton } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-toggle-button',
  templateUrl: './toggle-button.component.html',
  styleUrl: './toggle-button.component.scss',
  standalone: false,
})
export class ToggleButtonComponent {
  @Input() buttons: ToggleButton[];
  @Output() selectedChange = new EventEmitter<ToggleButton>();

  onSelectedChange(value: ToggleButton): void {
    const currentlySelected = this.buttons?.find(btn => btn.isSelected);
    if (currentlySelected) {
      currentlySelected.isSelected = false;
    }

    if (!currentlySelected || currentlySelected.label !== value.label) {
      value.isSelected = true;
      this.selectedChange.emit(value);
    }
  }
}
