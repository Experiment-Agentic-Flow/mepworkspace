import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { ToggleConfigItem } from './toggle-config-item';

@Component({
  selector: 'mep-toggle-button',
  templateUrl: './toggle-button.component.html',
  styleUrl: './toggle-button.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ToggleButtonComponent {
  @Input() toggleConfigs: ToggleConfigItem[];
  @Output() toggleChange: EventEmitter<string> = new EventEmitter<string>();

  handleToggleClick(toggled: boolean, i: number) {
    if (!toggled) {
      this.toggleConfigs.forEach((config) => (config.active = false));
      this.toggleConfigs[i].active = true;
      this.toggleChange.emit(this.toggleConfigs[i].btnId);
    }
  }
}
