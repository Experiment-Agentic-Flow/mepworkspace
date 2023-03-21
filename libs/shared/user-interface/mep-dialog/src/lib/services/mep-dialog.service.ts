import { Injectable } from '@angular/core';
import { DialogService } from '@ngneat/dialog';
import { TranslocoService } from '@ngneat/transloco';
import * as cloneDeep from 'lodash/cloneDeep';
import { Observable } from 'rxjs';
import { CustomDialogComponent } from '../components/custom-dialog/custom-dialog.component';
import {
  defaultDeleteConfirmationDialog,
  defaultOkConfirmationDialog,
  defaultQuitCreatingConfirmationDialog,
  defaultQuitEditingConfirmationDialog,
  MEPDialogOptions
} from '../components/custom-dialog/models/dialog-options';
import { featureScopeName } from '../transloco.scope';

@Injectable({
  providedIn: 'root',
})
export class MepDialogService {
  constructor(private translocoService: TranslocoService, private dialog: DialogService) {}

  customDialog(options: MEPDialogOptions) {
    return this.showDialog(options);
  }

  okConfirmation() {
    const mepDialogOptions = this.translateDialogOptions(defaultOkConfirmationDialog);
    return this.showDialog(mepDialogOptions);
  }

  deleteConfirmation() {
    const mepDialogOptions = this.translateDialogOptions(defaultDeleteConfirmationDialog);
    return this.showDialog(mepDialogOptions);
  }

  quitEditingConfirmation() {
    const mepDialogOptions = this.translateDialogOptions(defaultQuitEditingConfirmationDialog);
    return this.showDialog(mepDialogOptions);
  }

  quitCreatingConfirmation() {
    const mepDialogOptions = this.translateDialogOptions(defaultQuitCreatingConfirmationDialog);
    return this.showDialog(mepDialogOptions);
  }

  private showDialog(dialogOptions: MEPDialogOptions): {
    afterClosed$: Observable<boolean>;
  } {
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
        closeButtonTooltipText: dialogOptions.closeButtonTooltipText
      },
    });

    return dialogRef;
  }

  private translateDialogOptions(options: MEPDialogOptions): MEPDialogOptions {
    const translatedDialogOptions = cloneDeep(options);
    translatedDialogOptions.title = !!options.title
      ? this.translocoService.translate(`${featureScopeName}.${options.title}`)
      : null;
    translatedDialogOptions.message = !!options.message
      ? this.translocoService.translate(`${featureScopeName}.${options.message}`)
      : null;
    translatedDialogOptions.primaryButtonText = this.translocoService.translate(
      `${featureScopeName}.${options.primaryButtonText}`
    );
    translatedDialogOptions.secondaryButtonText = !!options.secondaryButtonText
      ? this.translocoService.translate(`${featureScopeName}.${options.secondaryButtonText}`)
      : null;
    translatedDialogOptions.closeButtonTooltipText = !!options.closeButtonTooltipText
      ? this.translocoService.translate(`${featureScopeName}.${options.closeButtonTooltipText}`)
      : null;
    return translatedDialogOptions;
  }
}
