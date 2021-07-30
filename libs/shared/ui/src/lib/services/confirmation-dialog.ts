import { Injectable } from '@angular/core';
import { DialogService } from '@ngneat/dialog';
import { TranslocoService } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';
import { BehaviorSubject } from 'rxjs';
import { CustomDialogComponent } from '../components/custom-dialog/custom-dialog.component';

@Injectable({
  providedIn: 'root',
})
export class ConfirmationDialog {

  afterClosed$ = new BehaviorSubject(undefined);

  constructor(
    private translocoService: TranslocoService,
    private dialog: DialogService) {}

  deleteConfirmation() {
    const result = this.customDialogNeat(
      'permanentlyDeleteItem',
      null,
      'deleteButton',
      'cancelButton',     
      "120px",
      "307px"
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
    dialogHeight: string,
    dialogWidth: string
  ): any {
    const dialogRef = this.dialog.open(CustomDialogComponent, {      
      enableClose: false,
      width:dialogWidth,
      height: dialogHeight,
      minHeight: dialogHeight,
      data: {
        title: this.translocoService.translate(title),
        message: this.translocoService.translate(message),
        primaryButtonText:this.translocoService.translate(primaryButtonText),
        secondaryButtonText:this.translocoService.translate(secondaryButtonText),
      }
    });

    return dialogRef;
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
