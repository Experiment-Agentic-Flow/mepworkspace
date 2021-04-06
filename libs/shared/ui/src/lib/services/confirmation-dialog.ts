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
      false,
      'deleteButton',
      'modal-delete-button',
      true
    );
    return result;
  }

  quitEditConfirmation() {
    const result = this.customDialog(
      'quitEdit',
      'warningQuit',
      'quit',
      true,
      'stay',
      'modal-blue-button',
      false
    );
    return result;
  }

  quitCreateConfirmation() {
    const result = this.customDialog(
      'quitCreate',
      'warningQuit',
      'quit',
      true,
      'stay',
      'modal-blue-button',
      false
    );
    return result;
  }

  private customDialog(
    title: string,
    message: string,
    firstButtonText: string,
    firstButtonresponse:any,
    secondButtonText: string,
    secondButtonCssClass: string,
    secondButtonResponse:any,
  ): any {
    const result = custom({
      title: this.translocoService.translate(title),
      messageHtml: this.translocoService.translate(message),
      buttons: [
        {
          text: this.translocoService.translate(firstButtonText),
          onClick: (e) => {
            return firstButtonresponse;
          },
        },
        {
          text: this.translocoService.translate(secondButtonText),
          elementAttr: { class: secondButtonCssClass },
          onClick: (e) => {
            return secondButtonResponse;
          },
        },
      ],
      showTitle: true,
    }).show();
    return result;
  }
}
