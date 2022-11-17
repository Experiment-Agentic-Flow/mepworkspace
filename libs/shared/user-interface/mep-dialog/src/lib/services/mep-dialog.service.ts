import { Injectable } from '@angular/core';
import { DialogService } from '@ngneat/dialog';
import { TranslocoService } from '@ngneat/transloco';
import { CustomDialogComponent } from '../components/custom-dialog/custom-dialog.component';
import {
  defaultDeleteConfirmationDialog,
  defaultOkConfirmationDialog,
  defaultQuitCreatingConfirmationDialog,
  defaultQuitEditingConfirmationDialog,
  MEPDialogOptions,
} from '../components/custom-dialog/models/dialog-options';

@Injectable({
  providedIn: 'root',
})
export class MepDialogService {
  constructor(private translocoService: TranslocoService, private dialog: DialogService) {}

  customDialog(options: MEPDialogOptions) {
    return this.showDialog(options);
  }

  okConfirmation() {
    const mepDialogOptions = this.translateDefaults(defaultOkConfirmationDialog);
    return this.showDialog(mepDialogOptions);
  }

  deleteConfirmation() {
    const mepDialogOptions = this.translateDefaults(defaultDeleteConfirmationDialog);
    return this.showDialog(mepDialogOptions);
  }

  quitEditingConfirmation() {
    const mepDialogOptions = this.translateDefaults(defaultQuitEditingConfirmationDialog);
    return this.showDialog(mepDialogOptions);
  }

  quitCreatingConfirmation() {
    const mepDialogOptions = this.translateDefaults(defaultQuitCreatingConfirmationDialog);
    return this.showDialog(mepDialogOptions);
  }

  private showDialog(dialogOptions: MEPDialogOptions): any {
    const dialogRef = this.dialog.open(CustomDialogComponent, {
      enableClose: false,
      width: dialogOptions.dialogWidth,
      height: dialogOptions.dialogHeight,
      minHeight: dialogOptions.dialogMinHeight,
      data: {
        title: dialogOptions.title,
        message: dialogOptions.message,
        primaryButtonText: dialogOptions.primaryButtonText,
        secondaryButtonText: dialogOptions.secondaryButtonText,
        isCloseButtonDisabled: dialogOptions.isCloseDisabled,
      },
    });

    return dialogRef;
  }

  private translateDefaults(options: MEPDialogOptions): MEPDialogOptions {
    options.title = this.translocoService.translate(options.title);
    options.message = this.translocoService.translate(options.message);
    options.primaryButtonText = this.translocoService.translate(options.primaryButtonText);
    options.secondaryButtonText = this.translocoService.translate(options.secondaryButtonText);

    return options;
  }
}
