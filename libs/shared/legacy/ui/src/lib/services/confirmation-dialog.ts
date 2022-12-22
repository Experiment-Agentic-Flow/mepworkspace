import { Injectable } from '@angular/core';
import { DialogService } from '@ngneat/dialog';
import { TranslocoService } from '@ngneat/transloco';
import { CustomDialogComponent } from '../components/custom-dialog/custom-dialog.component';

/**
 * @deprecated Use MepDialogService from shared/user-interface/mep-dialog instead.
 */
@Injectable({
  providedIn: 'root',
})
export class ConfirmationDialog {
  constructor(private translocoService: TranslocoService, private dialog: DialogService) {}

  okConfirmation(message?: string, isCloseDisabled?: boolean) {
    const dialogHeight = 'auto';
    const dialogWidth = '307px';
    const dialogMinHeight = '120px';

    const result = this.customDialog(
      null,
      message,
      'ok',
      null,
      isCloseDisabled,
      dialogHeight,
      dialogMinHeight,
      dialogWidth
    );
    return result;
  }

  customOkConfirmation(
    title?: string,
    message?: string,
    primaryButtonText?: string,
    secondaryButtonText?: string,
    isClosedDisabled?: boolean
  ) {
    const dialogHeight = 'auto';
    const dialogWidth = '307px';
    const dialogMinHeight = '120px';

    return this.customDialog(
      title,
      message,
      primaryButtonText,
      secondaryButtonText,
      isClosedDisabled,
      dialogHeight,
      dialogMinHeight,
      dialogWidth
    );
  }

  deleteConfirmation(message?: string) {
    const currentLanguage = this.translocoService.getActiveLang().substring(0, 2);
    const dialogHeight = 'auto';
    let dialogWidth = '307px';
    const dialogMinHeight = '120px';

    if (currentLanguage === 'fr') {
      dialogWidth = '355px';
    }

    const result = this.customDialog(
      'permanentlyDeleteItem',
      message,
      'yesDelete',
      'cancelButton',
      false,
      dialogHeight,
      dialogMinHeight,
      dialogWidth
    );
    return result;
  }

  quitEditConfirmation() {
    const currentLanguage = this.translocoService.getActiveLang().substring(0, 2);
    let dialogHeight = '141px';
    let dialogWidth = '307px';

    if (currentLanguage === 'fr') {
      dialogHeight = '141px';
      dialogWidth = '358px';
    }

    if (currentLanguage === 'de') {
      dialogHeight = '162px';
      dialogWidth = '348px';
    }

    const result = this.customDialog(
      'quitEdit',
      'warningQuit',
      'yesQuit',
      'keepEditing',
      false,
      dialogHeight,
      dialogHeight,
      dialogWidth
    );
    return result;
  }

  quitCreateConfirmation() {
    const currentLanguage = this.translocoService.getActiveLang().substring(0, 2);
    let dialogHeight = '141px';
    let dialogWidth = '307px';

    if (currentLanguage === 'fr') {
      dialogWidth = '331px';
    }

    if (currentLanguage === 'de') {
      dialogHeight = '162px';
      dialogWidth = '348px';
    }

    const result = this.customDialog(
      'quitCreate',
      'warningQuit',
      'yesQuit',
      'keepCreating',
      false,
      dialogHeight,
      dialogHeight,
      dialogWidth
    );
    return result;
  }

  private customDialog(
    title: string,
    message: string,
    primaryButtonText: string,
    secondaryButtonText: string,
    isCloseDisabled: boolean,
    dialogHeight: string,
    dialogMinHeight: string,
    dialogWidth: string
  ): any {
    const dialogRef = this.dialog.open(CustomDialogComponent, {
      enableClose: false,
      width: dialogWidth,
      height: dialogHeight,
      minHeight: dialogMinHeight,
      data: {
        title: this.translocoService.translate(title),
        message: this.translocoService.translate(message),
        primaryButtonText: this.translocoService.translate(primaryButtonText),
        secondaryButtonText: this.translocoService.translate(secondaryButtonText),
        isCloseButtonDisabled: isCloseDisabled,
      },
    });

    return dialogRef;
  }
}
