import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';

@Injectable({ providedIn: 'root' })
export class ConfirmationPopupService {
  readonly translationBaseSelector = 'settings.settings';

  constructor(private translocoService: TranslocoService, private dialogService: MepDialogService) {}

  showConfirmationDialog() {
    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(`${this.translationBaseSelector}.confirmation`),
      message: this.translocoService.translate(`${this.translationBaseSelector}.cancelWarningMessage`),
      primaryButtonText: this.translocoService.translate(`${this.translationBaseSelector}.yesCancel`),
      secondaryButtonText: this.translocoService.translate(`${this.translationBaseSelector}.no`),
    });

    return this.dialogService.customDialog(dialogOptions);
  }
}
