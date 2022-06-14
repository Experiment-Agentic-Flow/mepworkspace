import { Injectable } from '@angular/core';
import { SnackbarConfig, SnackbarEvents, SnackbarNames } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class DrawingCanvasSnackbarDefinition {
  constructor(private translocoService: TranslocoService) { }

  getLinkedViewNext(): SnackbarConfig {
    return {
      id: SnackbarNames.LinkedViewNextStep,
      content: this.translocoService.translate('linkedView.nextStepToast.content'),
      type: 'snack-info',
      icon: null,
      okBtn: { 
        type: SnackbarEvents.LinkedViewNextStepOk, 
        text: this.translocoService.translate('linkedView.nextStepToast.nextButton') 
      },
      cancelBtn: { 
        type: SnackbarEvents.LinkedViewNextStepCancel, 
        text: this.translocoService.translate('linkedView.nextStepToast.cancelButton') 
      }
    };
  };
}
