import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-button',
  templateUrl: './button.component.html',
  styleUrl: './button.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ButtonComponent {
  @Input() iconClass: any;
  @Input() buttonText: string;
  @Input() active: boolean = false;
  @Input() disabled: boolean = false;
  @Input() isToggleBtn: boolean = true;
  @Output() click: EventEmitter<boolean> = new EventEmitter();

  onClick() {
    if (!this.disabled) {
      this.changeActive();
      this.click.emit(this.active);
    }
  }

  changeActive() {
    if (this.isToggleBtn) {
      this.active = !this.active;
      this.iconClass &&
        Object.keys(this.iconClass).forEach((key) => {
          this.iconClass[key] = !this.iconClass[key];
        });
    }
  }
}
