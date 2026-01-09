import { Injectable } from '@angular/core';
import { DialogService } from '@ngneat/dialog';
import { TranslocoService } from '@jsverse/transloco';
import { cloneDeep } from 'lodash';
import { Observable } from 'rxjs';
import { CustomDialogComponent, DialogResult } from '../components/custom-dialog/custom-dialog.component';
import {
  defaultCancelWarningConfirmationDialog,
  defaultDeleteConfirmationDialog,
  defaultDiscardChangesConfirmationDialog,
  defaultQuitCreatingConfirmationDialog,
  defaultQuitEditingConfirmationDialog,
  MEPDialogOptions,
} from '../components/custom-dialog/models/dialog-options';
import { featureScopeName } from '../transloco.scope';

@Injectable({
  providedIn: 'root',
})
export class MepDialogService {
  constructor(
    private translocoService: TranslocoService,
    private dialog: DialogService
  ) {}

  customDialog(options: MEPDialogOptions): {
    afterClosed$: Observable<boolean>;
  } {
    return this.showDialog(options);
  }

  customDialogWithDontShowAgain(options: MEPDialogOptions): {
    afterClosed$: Observable<DialogResult>;
  } {
    return this.showDialog(options);
  }

  deleteConfirmation(options?: MEPDialogOptions): {
    afterClosed$: Observable<boolean>;
  } {
    if (options) {
      return this.showDialog(options);
    }
    const mepDialogOptions = this.translateDialogOptions(defaultDeleteConfirmationDialog);
    return this.showDialog(mepDialogOptions);
  }

  quitEditingConfirmation(): {
    afterClosed$: Observable<boolean>;
  } {
    const mepDialogOptions = this.translateDialogOptions(defaultQuitEditingConfirmationDialog);
    return this.showDialog(mepDialogOptions);
  }

  quitCreatingConfirmation(): {
    afterClosed$: Observable<boolean>;
  } {
    const mepDialogOptions = this.translateDialogOptions(defaultQuitCreatingConfirmationDialog);
    return this.showDialog(mepDialogOptions);
  }

  cancelWarningConfirmation(): {
    afterClosed$: Observable<boolean>;
  } {
    const mepDialogOptions = this.translateDialogOptions(defaultCancelWarningConfirmationDialog);
    return this.showDialog(mepDialogOptions);
  }

  discardChangesConfirmation(): {
    afterClosed$: Observable<boolean>;
  } {
    const mepDialogOptions = this.translateDialogOptions(defaultDiscardChangesConfirmationDialog);
    return this.showDialog(mepDialogOptions);
  }

  private showDialog<T = unknown>(
    dialogOptions: MEPDialogOptions
  ): {
    afterClosed$: Observable<T>;
  } {
    const dialogRef = this.dialog.open(CustomDialogComponent, {
      closeButton: false,
      enableClose: false,
      width: dialogOptions.dialogWidth,
      height: dialogOptions.dialogHeight,
      minHeight: dialogOptions.dialogMinHeight,
      data: {
        title: dialogOptions.title,
        message: dialogOptions.message,
        icon: dialogOptions.icon,
        primaryButtonText: dialogOptions.primaryButtonText,
        secondaryButtonText: dialogOptions.secondaryButtonText,
        isCloseButtonDisabled: dialogOptions.isCloseDisabled,
        useInnerHTML: dialogOptions.useInnerHTML,
        wrapperClass: dialogOptions.wrapperClass,
        showDontShowAgain: dialogOptions.showDontShowAgain,
        dontShowAgainText: dialogOptions.dontShowAgainText,
      },
    });

    return dialogRef;
  }

  private translateDialogOptions(options: MEPDialogOptions): MEPDialogOptions {
    const translatedDialogOptions = cloneDeep(options);
    translatedDialogOptions.title = this.translocoService.translate(`${featureScopeName}.${options.title}`);
    translatedDialogOptions.message = !!options.message
      ? this.translocoService.translate(`${featureScopeName}.${options.message}`)
      : null;
    translatedDialogOptions.primaryButtonText = this.translocoService.translate(
      `${featureScopeName}.${options.primaryButtonText}`
    );
    translatedDialogOptions.secondaryButtonText = this.translocoService.translate(
      `${featureScopeName}.${options.secondaryButtonText}`
    );

    return translatedDialogOptions;
  }
}
