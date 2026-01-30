import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'mep-header-buttons',
  templateUrl: './header-buttons.component.html',
  styleUrls: ['./header-buttons.component.scss'],
  standalone: true,
  imports: [CommonModule],
})
export class HeaderButtonsComponent {
  @Input() buttonText?: string;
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
