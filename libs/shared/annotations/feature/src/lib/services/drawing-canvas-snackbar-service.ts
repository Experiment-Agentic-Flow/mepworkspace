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
  annotationMergeConfig: SnackbarConfig = null;
  annotationSplitConfig: SnackbarConfig = null;
  linkExistingTakeoffConfig: SnackbarConfig = null;
  linkToEstimatingConfig: SnackbarConfig = null;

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

  toggleAnnotationMerge(isShown) {
    if (isShown) {
      this.annotationMergeConfig = {
        id: SnackbarNames.AnnotationMerge,
        content: this.translocoService.translate('graphicalTakeoff.annotationMergeToast.toastContent'),
        type: 'snack-info',
        cancelBtnText: this.translocoService.translate('graphicalTakeoff.annotationMergeToast.cancelButton')
      };
    }
    else {
      this.annotationMergeConfig = null;
    }
  };

  toggleAnnotationSplit(isShown) {
    if (isShown) {
      this.annotationSplitConfig = {
        id: SnackbarNames.AnnotationSplit,
        content: this.translocoService.translate('graphicalTakeoff.annotationSplitToast.toastContent'),
        type: 'snack-info',
        cancelBtnText: this.translocoService.translate('graphicalTakeoff.annotationSplitToast.cancelButton')
      };
    }
    else {
      this.annotationSplitConfig = null;
    }
  };

  toggleLinkExistingTakeoff(isShown) {
    if (isShown) {
      this.linkExistingTakeoffConfig = {
        id: SnackbarNames.LinkExistingTakeoff,
        content: this.translocoService.translate('sharedAnnotations.linkTakeoff.linkExistingTakeoffAnnotationToast'),
        type: 'snack-info',
      };
    }
    else {
      this.linkExistingTakeoffConfig = null;
    }
  };

  toggleLinkToEstimating(isShown) {
    if (isShown) {
      this.linkToEstimatingConfig = {
        id: SnackbarNames.LinkToEstimating,
        content: this.translocoService.translate('sharedAnnotations.linkTakeoff.linkToEstimatingToast'),
        type: 'snack-info',
      };
    }
    else {
      this.linkToEstimatingConfig = null;
    }
  };

  hideAllSnackbars() {
    this.toggleLinkedViewNext(false);
    this.toggleAnnotationMerge(false);
    this.toggleAnnotationSplit(false);
    this.toggleLinkExistingTakeoff(false);
    this.toggleLinkToEstimating(false);
  }
}
