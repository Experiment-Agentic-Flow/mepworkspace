import { Component } from '@angular/core';

@Component({
  selector: 'mep-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
})
export class SettingsComponent {
  isNotificationSettingsVisible: Boolean = true;
  ngOnInit(): void {}

  onSettingsClick(type: string) {
    if (type == 'notification') {
      this.isNotificationSettingsVisible = true;
    } else {
      this.isNotificationSettingsVisible = false;
    }
  }
}
