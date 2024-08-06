import { Component, EventEmitter, Input, Output } from "@angular/core";
import { ToggleConfigItem } from "./toggle-config-item";

@Component({
  selector: 'mep-toggle-button',
  templateUrl: './toggle-button.component.html',
  styleUrl: './toggle-button.component.scss',
})
export class ToggleButtonComponent {

  firstBtnActive = true;
  @Input() toggleConfigs: ToggleConfigItem[];
  @Output() toggleChange: EventEmitter<boolean> = new EventEmitter<boolean>();

  handleToggleClick(toggled: boolean) {
    if (!toggled) {
      this.firstBtnActive = !this.firstBtnActive;
      this.toggleChange.emit(this.firstBtnActive);
    }
  }
}
