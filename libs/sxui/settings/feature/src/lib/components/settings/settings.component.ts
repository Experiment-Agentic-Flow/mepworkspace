import { Component } from '@angular/core';
import { take } from 'rxjs/operators';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
@Component({
  selector: 'mep-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
  standalone: false,
})
export class SettingsComponent {
  readonly translationBaseSelector = 'settings.settings';
  isNotificationSettingsVisible: Boolean = true;

  constructor(private dialogService: MepDialogService) {}

  ngOnInit(): void {}

  onSettingsClick(type: string) {
    if (type === 'notification') {
      this.isNotificationSettingsVisible = true;
    } else {
      this.isNotificationSettingsVisible = false;
    }
  }

  public canDeactivate() {
    const result = this.dialogService.cancelWarningConfirmation();
    return new Promise((resolve) => {
      result.afterClosed$.pipe(take(1)).subscribe((dialogResult) => {
        resolve(dialogResult);
      });
    });
  }
}
