import { Injectable } from '@angular/core';
import { SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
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
        id: 'manualAlignStepOne',
        content: this.translocoService.translate('sharedDrawingCompareFeature.alignment.firstManualAlignToastMsg'),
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
        id: 'manualAlignStepTwo',
        content: this.translocoService.translate('sharedDrawingCompareFeature.alignment.secondManualAlignToastMsg'),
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
        id: 'autoAlignSuccess',
        content: this.translocoService.translate('sharedDrawingCompareFeature.alignment.autoAlignSuccessToastMsg'),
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
        id: 'manualAlignmentSuccess',
        content: this.translocoService.translate('sharedDrawingCompareFeature.alignment.manualAlignSuccessToastMsg'),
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
        id: 'realignSuccess',
        content: this.translocoService.translate('sharedDrawingCompareFeature.alignment.realignSuccessToastMsg'),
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
