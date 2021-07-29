import { Injectable } from '@angular/core';
import { DialogService } from '@ngneat/dialog';
import { TranslocoService } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';
import { CustomDialogComponent } from '../components/custom-dialog/custom-dialog.component';

@Injectable({
  providedIn: 'root',
})
export class ConfirmationDialog {
  constructor(
    private translocoService: TranslocoService,
    private dialog: DialogService) {}

  deleteConfirmation() {
    const result = this.customDialogNeat(
      'deleteItem',
      'warningDelete',
      'cancelButton',     
      'deleteButton'
     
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

  private customDialogNeat(
    title: string,
    message: string,
    primaryButtonText: string,
    secondaryButtonText: string,
  ): any {
    const dialogRef = this.dialog.open(CustomDialogComponent, {      
      enableClose: false,
      data: {
        title: this.translocoService.translate(title),
        message: this.translocoService.translate(message),
        primaryButtonText:this.translocoService.translate(primaryButtonText),
        secondaryButtonText:this.translocoService.translate(secondaryButtonText),
      }
    });
    dialogRef.afterClosed$.subscribe(result => {
      console.log(`After dialog has been closed ${result}`);
    });
  }

  private customDialog(
    title: string,
    message: string,
    firstButtonText: string,
    firstButtonResponse:any,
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
            return firstButtonResponse;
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
