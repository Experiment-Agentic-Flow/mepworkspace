import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'fabui-settings-page',
  imports: [],
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPage {}
