import { Component, EventEmitter, Input, Output } from "@angular/core";

@Component({
  selector: 'mep-button',
  templateUrl: './button.component.html',
  styleUrl: './button.component.scss',
})
export class ButtonComponent {
  @Input() iconClass: any;
  @Input() buttonText: string;
  @Input() active: boolean = false;
  @Output() click: EventEmitter<boolean> = new EventEmitter();

  onClick() {
    this.changeActive();
    this.click.emit(this.active);
  }

  changeActive() {
    this.active = !this.active;
    this.iconClass && Object.keys(this.iconClass).forEach(key => {
      this.iconClass[key] = !this.iconClass[key];
    });
  }
}
