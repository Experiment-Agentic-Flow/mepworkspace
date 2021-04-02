import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';

@Injectable({
  providedIn: 'root',
})
export class ConfirmationDialog {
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

  quitEditConfirmation() {
    const result = this.customDialog(
      'quitEdit',
      'warningQuit',
      'quit',
      'stay',
      'modal-blue-button'
    );
    return result;
  }

  quitCreateConfirmation() {
    const result = this.customDialog(
      'quitCreate',
      'warningQuit',
      'quit',
      'stay',
      'modal-blue-button'
    );
    return result;
  }

  private customDialog(
    title: string,
    message: string,
    firstButtonText: string,
    secondButtonText: string,
    secondButtonCssClass: string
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
          elementAttr: { class: secondButtonCssClass },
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
