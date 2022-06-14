import { Injectable } from '@angular/core';
import { SnackbarConfig, SnackbarEvents, SnackbarNames } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class DrawingCompareSnackbarDefinition {
  constructor(private translocoService: TranslocoService) { }

  getManualAlignStepOne(): SnackbarConfig {
    return {
      id: SnackbarNames.ManualAlignStepOne,
      content: this.translocoService.translate('sharedAnnotations.drawingCompare.firstManualAlignToastMsg'),
      type: 'snack-info',
      icon: 'fa fa-check-circle',
      okBtn: { 
        type: SnackbarEvents.ManualAlignStepOneOk, 
        text: this.translocoService.translate('sharedAnnotations.drawingCompare.next') 
      },
      cancelBtn: { 
        type: SnackbarEvents.ManualAlignStepOneCancel,
        text: this.translocoService.translate('sharedAnnotations.drawingCompare.cancelButton') 
      }
    };
  };

  getManualAlignStepTwo(): SnackbarConfig {
    return {
      id: SnackbarNames.ManualAlignStepTwo,
      content: this.translocoService.translate('sharedAnnotations.drawingCompare.secondManualAlignToastMsg'),
      type: 'snack-info',
      icon: 'fa fa-check-circle',
      okBtn: { 
        type: SnackbarEvents.ManualAlignStepTwoOk, 
        text: this.translocoService.translate('sharedAnnotations.drawingCompare.next') 
      },
      cancelBtn: { 
        type: SnackbarEvents.ManualAlignStepTwoCancel, 
        text: this.translocoService.translate('sharedAnnotations.drawingCompare.cancelButton') 
      }
    };
  };

  getAutoAlignSuccess(): SnackbarConfig {
    return {
      id: SnackbarNames.AutoAlignSuccess,
      content: this.translocoService.translate('sharedAnnotations.drawingCompare.autoAlignSuccessToastMsg'),
      type: 'snack-success',
      icon: 'fa fa-check-circle',
      okBtn: null,
      cancelBtn: null
    };
  };

  getManualAlignSuccess(): SnackbarConfig {
    return {
      id: SnackbarNames.ManualAlignmentSuccess,
      content: this.translocoService.translate('sharedAnnotations.drawingCompare.manualAlignSuccessToastMsg'),
      type: 'snack-success',
      icon: 'fa fa-check-circle',
      okBtn: null,
      cancelBtn: null
    };
  };
}
