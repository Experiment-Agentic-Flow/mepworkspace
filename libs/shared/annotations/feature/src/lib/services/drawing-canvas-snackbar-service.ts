import { Injectable } from '@angular/core';
import { SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SnackbarNames } from '@hcworkspace/shared/annotations/model';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class DrawingCanvasSnackbarService {
  constructor(private translocoService: TranslocoService) { }

  linkedViewNextConfig: SnackbarConfig = null;

  toggleLinkedViewNext(isShown) {
    if (isShown) {
      this.linkedViewNextConfig = {
        id: SnackbarNames.LinkedViewNextStep,
        content: this.translocoService.translate('linkedView.nextStepToast.content'),
        type: 'snack-info',
        okBtnText: this.translocoService.translate('linkedView.nextStepToast.nextButton'),
        cancelBtnText: this.translocoService.translate('linkedView.nextStepToast.cancelButton')
      };
    }
    else {
      this.linkedViewNextConfig = null;
    }
  }

  hideAllSnackbars() {
    this.toggleLinkedViewNext(false);
  }
}
