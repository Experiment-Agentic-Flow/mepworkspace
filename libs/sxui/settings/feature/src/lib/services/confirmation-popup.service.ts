import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import { custom } from 'devextreme/ui/dialog';

@Injectable({ providedIn: 'root' })
export class ConfirmationPopupService {
  readonly translationBaseSelector = 'settings.settings';
  public dialogFns: DialogFnsType = { alert, custom };

  constructor(private translocoService: TranslocoService) {}

  showConfirmationDialog() {
    return this.dialogFns.custom({
      title: 'Confirmation',
      messageHtml: this.translocoService.translate(`${this.translationBaseSelector}.cancelWarningMessage`),
      buttons: [
        {
          text: this.translocoService.translate(`${this.translationBaseSelector}.no`),
          elementAttr: { class: 'modal-blue-button' },
          onClick: () => {
            return false;
          },
        },
        {
          text: this.translocoService.translate(`${this.translationBaseSelector}.yesCancel`),
          onClick: () => {
            return true;
          },
        },
      ],
      showTitle: true,
    });
  }
}
