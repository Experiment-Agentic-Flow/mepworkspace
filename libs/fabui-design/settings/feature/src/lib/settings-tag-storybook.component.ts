import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcBadgeComponent,
  ModusWcIconComponent,
  ModusWcChipComponent,
  ModusWcRadioComponent,
} from '@hcworkspace/fabui-design/ui-components';

@Component({
  selector: 'fabui-settings-tag-storybook',
  standalone: true,
  imports: [CommonModule, ModusWcBadgeComponent, ModusWcIconComponent, ModusWcChipComponent, ModusWcRadioComponent],
  templateUrl: './settings-tag-storybook.component.html',
  styleUrls: ['./settings-tag-storybook.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsTagStorybookComponent {}
