import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { ToggleButton } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-toggle-button',
  templateUrl: './toggle-button.component.html',
  styleUrl: './toggle-button.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ToggleButtonComponent {
  @Input() buttons: ToggleButton[];
  @Output() selectedChange = new EventEmitter<ToggleButton>();

  onSelectedChange(value: ToggleButton): void {
    const alreadySelected = this.buttons?.some((btn) => btn.label === value.label && btn.isSelected);

    if (!alreadySelected) {
      this.buttons?.forEach((btn) => (btn.isSelected = btn.label === value.label));
      this.selectedChange.emit(value);
    }
  }
}
