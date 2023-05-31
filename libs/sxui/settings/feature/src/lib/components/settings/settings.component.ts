import { Component } from '@angular/core';
import { ConfirmationPopupService } from '../../services/confirmation-popup.service';
import { take } from 'rxjs/operators';
@Component({
  selector: 'mep-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
})
export class SettingsComponent {
  readonly translationBaseSelector = 'settings.settings';
  isNotificationSettingsVisible: Boolean = false;

  constructor(private confirmationPopupService: ConfirmationPopupService) {}

  ngOnInit(): void {}

  onSettingsClick(type: string) {
    if (type === 'notification') {
      this.isNotificationSettingsVisible = true;
    } else {
      this.isNotificationSettingsVisible = false;
    }
  }

  public canDeactivate() {
    const result = this.confirmationPopupService.showConfirmationDialog();
    return new Promise((resolve) => {
      result.afterClosed$.pipe(take(1)).subscribe((dialogResult) => {
        resolve(dialogResult);
      });
    });
  }
}
