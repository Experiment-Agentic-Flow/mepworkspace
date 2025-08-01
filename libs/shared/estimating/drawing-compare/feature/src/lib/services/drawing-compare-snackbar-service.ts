import { Injectable } from '@angular/core';
import { SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SnackbarNames } from '@hcworkspace/shared/estimating/annotations/model';
import { TranslocoService } from '@jsverse/transloco';

@Injectable({
  providedIn: 'root',
})
export class DrawingCompareSnackbarService {
  constructor(private translocoService: TranslocoService) {}

  autoAlignSuccessConfig: SnackbarConfig = null;
  manualAlignSuccessConfig: SnackbarConfig = null;
  manualAlignStepOneConfig: SnackbarConfig = null;
  manualAlignStepTwoConfig: SnackbarConfig = null;
  realignSuccessConfig: SnackbarConfig = null;

  toggleManualAlignStepOne(isShown) {
    if (isShown) {
      this.manualAlignStepOneConfig = {
        id: SnackbarNames.ManualAlignStepOne,
        content: this.translocoService.translate('sharedAnnotations.drawingCompare.firstManualAlignToastMsg'),
        type: 'snack-info',
        icon: 'fa fa-check-circle',
      };
    } else {
      this.manualAlignStepOneConfig = null;
    }
  }

  toggleManualAlignStepTwo(isShown) {
    if (isShown) {
      this.manualAlignStepTwoConfig = {
        id: SnackbarNames.ManualAlignStepTwo,
        content: this.translocoService.translate('sharedAnnotations.drawingCompare.secondManualAlignToastMsg'),
        type: 'snack-info',
        icon: 'fa fa-check-circle',
      };
    } else {
      this.manualAlignStepTwoConfig = null;
    }
  }

  toggleAutoAlignSuccess(isShown) {
    if (isShown) {
      this.autoAlignSuccessConfig = {
        id: SnackbarNames.AutoAlignSuccess,
        content: this.translocoService.translate('sharedAnnotations.drawingCompare.autoAlignSuccessToastMsg'),
        type: 'snack-success',
        icon: 'fa fa-check-circle',
      };
    } else {
      this.autoAlignSuccessConfig = null;
    }
  }

  toggleManualAlignSuccess(isShown) {
    if (isShown) {
      this.manualAlignSuccessConfig = {
        id: SnackbarNames.ManualAlignmentSuccess,
        content: this.translocoService.translate('sharedAnnotations.drawingCompare.manualAlignSuccessToastMsg'),
        type: 'snack-success',
        icon: 'fa fa-check-circle',
      };
    } else {
      this.manualAlignSuccessConfig = null;
    }
  }

  toggleRealignSuccess(isShown) {
    if (isShown) {
      this.realignSuccessConfig = {
        id: SnackbarNames.RealignSuccess,
        content: this.translocoService.translate('sharedAnnotations.drawingCompare.realignSuccessToastMsg'),
        type: 'snack-success',
        icon: 'fa fa-check-circle',
      };
    } else {
      this.realignSuccessConfig = null;
    }
  }

  hideAllSnackbars() {
    this.toggleManualAlignStepOne(false);
    this.toggleManualAlignStepTwo(false);
    this.toggleAutoAlignSuccess(false);
    this.toggleManualAlignSuccess(false);
    this.toggleRealignSuccess(false);
  }
}
