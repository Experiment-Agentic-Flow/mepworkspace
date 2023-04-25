import { Inject, Injectable } from '@angular/core';
import { SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SnackbarNames } from '@hcworkspace/shared/estimating/annotations/model';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
//import { scopeName } from '../../transloco.scope';
import { combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { scopeName } from '../transloco.scope';

@Injectable({
  providedIn: 'any',
})
export class DrawingCanvasSnackbarService {
  
  linkedViewNextConfig: SnackbarConfig = null;
  annotationLinkConfig: SnackbarConfig = null;
  annotationMergeConfig: SnackbarConfig = null;
  annotationSplitConfig: SnackbarConfig = null;
  autoCountDrawConfig: SnackbarConfig = null;
  autoCountDrawSecondaryConfig: SnackbarConfig = null;
  autoCountReviewConfig: SnackbarConfig = null;
  linkExistingTakeoffConfig: SnackbarConfig = null;
  linkToEstimatingConfig: SnackbarConfig = null;
  multiPageRunSelectConfig: SnackbarConfig = null;
  multiPageRunInProgressConfig: SnackbarConfig = null;
  multiPageRunNoScaleConfig: SnackbarConfig = null;
  private scopes: ProviderScope[];

  //constructor(private translocoService: TranslocoService) {}

  constructor(
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) translocoScopes: ProviderScope[]
  ) {
    //const scope = translocoScopes.find((scope) => scope.scope === scopeName);
    this.scopes = translocoScopes;
    // const translationKeys = ['toastContent', 'linkButton', 'cancelButton'];
    // combineLatest(
    //   translationKeys.map((key) =>
    //     this.translocoService.selectTranslate(`annotationLinkToast.${key}`, {}, scope)
    //   )
    // )
    //   .pipe(
    //     take(1),
    //     map((translatedValues) => {
    //       const translation: any = {};
    //       translationKeys.forEach((key, index) => (translation[key] = translatedValues[index]));

    //       return translation;
    //     })
    //   )
    //   .subscribe((translation) => {
    //     this.annotationLinkConfig = {
    //       id: SnackbarNames.AnnotationLink,
    //       content: translation.toastContent,
    //       type: 'snack-info',
    //       okBtnText: translation.linkButton,
    //       cancelBtnText: translation.cancelButton,
    //     };
    //   });
  }

  toggleLinkedViewNext(isShown) {
    if (isShown) {
      this.linkedViewNextConfig = {
        id: SnackbarNames.LinkedViewNextStep,
        content: this.translocoService.translate('linkedView.nextStepToast.content'),
        type: 'snack-info',
        okBtnText: this.translocoService.translate('linkedView.nextStepToast.nextButton'),
        cancelBtnText: this.translocoService.translate('linkedView.nextStepToast.cancelButton'),
      };
    } else {
      this.linkedViewNextConfig = null;
    }
  }

  toggleAnnotationLink(isShown) {
    if (isShown) {
      const scope = this.scopes.find((scope) => scope.scope === scopeName);
      const translationKeys = ['toastContent', 'linkButton', 'cancelButton'];
      combineLatest(
        translationKeys.map((key) => this.translocoService.selectTranslate(`annotationLinkToast.${key}`, {}, scope))
      )
        .pipe(
          take(1),
          map((translatedValues) => {
            const translation: any = {};
            translationKeys.forEach((key, index) => (translation[key] = translatedValues[index]));

            return translation;
          })
        )
        .subscribe((translation) => {
          this.annotationLinkConfig = {
            id: SnackbarNames.AnnotationLink,
            content: translation.toastContent,
            type: 'snack-info',
            okBtnText: translation.linkButton,
            cancelBtnText: translation.cancelButton,
          };
        });
      // this.annotationLinkConfig = {
      //   id: SnackbarNames.AnnotationLink,
      //   content: this.translocoService.translate('graphicalTakeoff.annotationLinkToast.toastContent'),
      //   type: 'snack-info',
      //   okBtnText: this.translocoService.translate('graphicalTakeoff.annotationLinkToast.linkButton'),
      //   cancelBtnText: this.translocoService.translate('graphicalTakeoff.annotationLinkToast.cancelButton'),
      // };
    } else {
      this.annotationLinkConfig = null;
    }
  }

  toggleAnnotationMerge(isShown) {
    if (isShown) {
      this.annotationMergeConfig = {
        id: SnackbarNames.AnnotationMerge,
        content: this.translocoService.translate('graphicalTakeoff.annotationMergeToast.toastContent'),
        type: 'snack-info',
        cancelBtnText: this.translocoService.translate('graphicalTakeoff.annotationMergeToast.cancelButton'),
      };
    } else {
      this.annotationMergeConfig = null;
    }
  }

  toggleAnnotationSplit(isShown) {
    if (isShown) {
      this.annotationSplitConfig = {
        id: SnackbarNames.AnnotationSplit,
        content: this.translocoService.translate('graphicalTakeoff.annotationSplitToast.toastContent'),
        type: 'snack-info',
        cancelBtnText: this.translocoService.translate('graphicalTakeoff.annotationSplitToast.cancelButton'),
      };
    } else {
      this.annotationSplitConfig = null;
    }
  }

  toggleAutoCountDraw(isShown) {
    if (isShown) {
      this.autoCountDrawConfig = {
        id: SnackbarNames.AutoCountDraw,
        content: this.translocoService.translate('autoCount.toast.toastContent'),
        type: 'snack-info',
        cancelBtnText: this.translocoService.translate('autoCount.toast.cancelButton'),
      };
    } else {
      this.autoCountDrawConfig = null;
    }
  }

  toggleAutoCountDrawSecondary(isShown) {
    if (isShown) {
      this.autoCountDrawSecondaryConfig = {
        id: SnackbarNames.AutoCountDrawSecondary,
        content: this.translocoService.translate('autoCount.toast.toastContentDefineSecondarySearchArea'),
        type: 'snack-info',
        cancelBtnText: this.translocoService.translate('autoCount.toast.cancelButton'),
      };
    } else {
      this.autoCountDrawSecondaryConfig = null;
    }
  }

  toggleAutoCountReview(isShown) {
    if (isShown) {
      this.autoCountReviewConfig = {
        id: SnackbarNames.AutoCountReview,
        content: this.translocoService.translate('autoCount.toast.contentReviewOnDrawing'),
        type: 'snack-info',
        cancelBtnText: this.translocoService.translate('autoCount.toast.cancelButtonReviewOnDrawing'),
      };
    } else {
      this.autoCountReviewConfig = null;
    }
  }

  toggleLinkExistingTakeoff(isShown) {
    if (isShown) {
      this.linkExistingTakeoffConfig = {
        id: SnackbarNames.LinkExistingTakeoff,
        content: this.translocoService.translate('sharedAnnotations.linkTakeoff.linkExistingTakeoffAnnotationToast'),
        type: 'snack-info',
      };
    } else {
      this.linkExistingTakeoffConfig = null;
    }
  }

  toggleLinkToEstimating(isShown) {
    if (isShown) {
      this.linkToEstimatingConfig = {
        id: SnackbarNames.LinkToEstimating,
        content: this.translocoService.translate('sharedAnnotations.linkTakeoff.linkToEstimatingToast'),
        type: 'snack-info',
      };
    } else {
      this.linkToEstimatingConfig = null;
    }
  }

  toggleMultiPageRunSelect(isShown) {
    if (isShown) {
      this.multiPageRunSelectConfig = {
        id: SnackbarNames.MultiPageRunSelect,
        content: this.translocoService.translate('sharedAnnotations.multiPageRun.toast.toastContent'),
        type: 'snack-info',
        cancelBtnText: this.translocoService.translate('sharedAnnotations.multiPageRun.toast.cancelButton'),
      };
    } else {
      this.multiPageRunSelectConfig = null;
    }
  }

  toggleMultiPageRunInProgress(isShown) {
    if (isShown) {
      this.multiPageRunInProgressConfig = {
        id: SnackbarNames.MultiPageRunInProgress,
        content: this.translocoService.translate('sharedAnnotations.multiPageRun.toast.multiPageRunInprogress'),
        type: 'snack-info',
        cancelBtnText: this.translocoService.translate('sharedAnnotations.multiPageRun.toast.cancelButton'),
      };
    } else {
      this.multiPageRunInProgressConfig = null;
    }
  }

  toggleMultiPageRunNoScale(isShown) {
    if (isShown) {
      this.multiPageRunNoScaleConfig = {
        id: SnackbarNames.MultiPageRunNoScale,
        content: this.translocoService.translate('sharedAnnotations.multiPageRun.toast.noScale'),
        type: 'snack-info',
        cancelBtnText: this.translocoService.translate('sharedAnnotations.multiPageRun.toast.cancelButton'),
      };
    } else {
      this.multiPageRunNoScaleConfig = null;
    }
  }

  hideAllSnackbars() {
    this.toggleLinkedViewNext(false);
    this.toggleAnnotationLink(false);
    this.toggleAnnotationMerge(false);
    this.toggleAnnotationSplit(false);
    this.toggleAutoCountDraw(false);
    this.toggleAutoCountDrawSecondary(false);
    this.toggleAutoCountReview(false);
    this.toggleLinkExistingTakeoff(false);
    this.toggleLinkToEstimating(false);
    this.toggleMultiPageRunSelect(false);
    this.toggleMultiPageRunInProgress(false);
    this.toggleMultiPageRunNoScale(false);
  }
}
