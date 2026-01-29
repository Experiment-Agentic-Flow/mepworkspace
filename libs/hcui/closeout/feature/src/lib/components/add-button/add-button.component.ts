import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'mep-add-button',
  templateUrl: './add-button.component.html',
  styleUrls: ['./add-button.component.scss'],
  standalone: true,
  imports: [CommonModule],
})
export class AddButtonComponent {
  @Input() buttonText = 'Add';
  @Input() buttonId = 'addButton';
  @Input() disabled = false;
  @Input() dataProductId?: string;
  @Output() buttonClick = new EventEmitter<void>();

  onClick(): void {
    if (!this.disabled) {
      this.buttonClick.emit();
    }
  }
}
