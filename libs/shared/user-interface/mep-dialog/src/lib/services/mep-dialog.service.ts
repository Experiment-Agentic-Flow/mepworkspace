import { Injectable } from '@angular/core';
import { DialogService } from '@ngneat/dialog';
import { TranslocoService } from '@jsverse/transloco';
import { cloneDeep } from 'lodash';
import { map, Observable } from 'rxjs';
import { CustomDialogComponent } from '../components/custom-dialog/custom-dialog.component';
import {
  defaultCancelWarningConfirmationDialog,
  defaultDeleteConfirmationDialog,
  defaultDiscardChangesConfirmationDialog,
  defaultQuitCreatingConfirmationDialog,
  defaultQuitEditingConfirmationDialog,
  MEPDialogOptions,
  MEPDialogResult,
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

  customDialog(options: MEPDialogOptions) {
    const dontShowAgain = localStorage.getItem(options.doNotShowAgainOptions?.key) === 'true';
    if (dontShowAgain) {
      return {
        afterClosed$: new Observable<boolean>((subscriber) => {
          subscriber.next(true);
          subscriber.complete();
        }),
      };
    }
    const { afterClosed$ } = this.showDialog(options);
    return { afterClosed$: afterClosed$.pipe(map((r) => r === MEPDialogResult.Primary)) };
  }

   customDialogWithMultipleResults(options: MEPDialogOptions) {
    const dontShowAgain = localStorage.getItem(options.doNotShowAgainOptions?.key) === 'true';
    if (dontShowAgain) {
      return {
        afterClosed$: new Observable<MEPDialogResult>((subscriber) => {
          subscriber.next(MEPDialogResult.Primary);
          subscriber.complete();
        }),
      };
    }
    return this.showDialog(options);
  }

  deleteConfirmation(options?: MEPDialogOptions) {
    if (options) {
      const { afterClosed$ } = this.showDialog(options);
      return { afterClosed$: afterClosed$.pipe(map((r) => r === MEPDialogResult.Primary)) };
    }
    const mepDialogOptions = this.translateDialogOptions(defaultDeleteConfirmationDialog);
    const { afterClosed$ } = this.showDialog(mepDialogOptions);
    return { afterClosed$: afterClosed$.pipe(map((r) => r === MEPDialogResult.Primary)) };
  }

  quitEditingConfirmation() {
    const mepDialogOptions = this.translateDialogOptions(defaultQuitEditingConfirmationDialog);
    const { afterClosed$ } = this.showDialog(mepDialogOptions);
    return { afterClosed$: afterClosed$.pipe(map((r) => r === MEPDialogResult.Primary)) };
  }

  quitCreatingConfirmation() {
    const mepDialogOptions = this.translateDialogOptions(defaultQuitCreatingConfirmationDialog);
    const { afterClosed$ } = this.showDialog(mepDialogOptions);
    return { afterClosed$: afterClosed$.pipe(map((r) => r === MEPDialogResult.Primary)) };
  }

  cancelWarningConfirmation() {
    const mepDialogOptions = this.translateDialogOptions(defaultCancelWarningConfirmationDialog);
    const { afterClosed$ } = this.showDialog(mepDialogOptions);
    return { afterClosed$: afterClosed$.pipe(map((r) => r === MEPDialogResult.Primary)) };
  }

  discardChangesConfirmation() {
    const mepDialogOptions = this.translateDialogOptions(defaultDiscardChangesConfirmationDialog);
    const { afterClosed$ } = this.showDialog(mepDialogOptions);
    return { afterClosed$: afterClosed$.pipe(map((r) => r === MEPDialogResult.Primary)) };
  }

  private showDialog(dialogOptions: MEPDialogOptions): {
    afterClosed$: Observable<MEPDialogResult>;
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
        outlineButtonText: dialogOptions.outlineButtonText,
        primaryButtonText: dialogOptions.primaryButtonText,
        secondaryButtonText: dialogOptions.secondaryButtonText,
        isCloseButtonDisabled: dialogOptions.isCloseDisabled,
        useInnerHTML: dialogOptions.useInnerHTML,
        wrapperClass: dialogOptions.wrapperClass,
        doNotShowAgainOptions: dialogOptions.doNotShowAgainOptions,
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
