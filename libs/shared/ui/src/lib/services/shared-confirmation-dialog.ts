import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';

@Injectable({
  providedIn: 'root',
})
export class SharedConfirmationDialog {
  constructor(private translocoService: TranslocoService) {}

  deleteConfirmation() {
    const result = this.customDialog(
      'deleteItem',
      'warningDelete',
      'cancelButton',
      'deleteButton',
      'modal-delete-button'
    );
    return result;
  }

  private customDialog(
    title: string,
    message: string,
    firstButtonText: string,
    secondButtonText: string,
    cssClasssecondButton: string
  ): any {
    const result = custom({
      title: this.translocoService.translate(title),
      messageHtml: this.translocoService.translate(message),
      buttons: [
        {
          text: this.translocoService.translate(firstButtonText),
          onClick: (e) => {
            return false;
          },
        },
        {
          text: this.translocoService.translate(secondButtonText),
          elementAttr: { class: cssClasssecondButton },
          onClick: (e) => {
            return true;
          },
        },
      ],
      showTitle: true,
    }).show();
    return result;
  }
}
