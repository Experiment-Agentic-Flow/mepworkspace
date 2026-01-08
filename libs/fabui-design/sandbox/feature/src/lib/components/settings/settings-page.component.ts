import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SettingsComponent } from './settings.component';

@Component({
  selector: 'fabui-settings-page',
  standalone: true,
  imports: [CommonModule, SettingsComponent],
  template: `
    <fabui-settings></fabui-settings>
  `,
  styles: []
})
export class SettingsPageComponent {
}


