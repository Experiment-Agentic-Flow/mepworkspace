import { Injectable } from '@angular/core';
import { SnackbarNames } from '@hcworkspace/shared/estimating/annotations/model';
import { SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoService } from '@jsverse/transloco';

@Injectable({
  providedIn: 'root',
})
export class DrawingCanvasSnackbarService {
  linkedViewFirstConfig: SnackbarConfig = null;
  linkedViewSecondConfig: SnackbarConfig = null;
  annotationMergeConfig: SnackbarConfig = null;
  annotationSplitConfig: SnackbarConfig = null;
  multiPageRunSelectConfig: SnackbarConfig = null;
  multiPageRunInProgressConfig: SnackbarConfig = null;
  multiPageRunNoScaleConfig: SnackbarConfig = null;
  manageSymbolPointsConfig: SnackbarConfig = null;
  selectEndpointSnackbarConfig: SnackbarConfig = null;
  createEndpointOnDrawingSnackbarConfig: SnackbarConfig = null;

  constructor(private translocoService: TranslocoService) {}

  toggleLinkedViewFirst(isShown: boolean) {
    if (isShown) {
      this.linkedViewFirstConfig = {
        id: SnackbarNames.LinkedViewFirstStep,
        content: this.translocoService.translate(
          'sharedGraphicalTakeoffFeature.linkedView.firstStepInstructions.content'
        ),
        type: 'snack-info',
        cancelBtnText: this.translocoService.translate(
          'sharedGraphicalTakeoffFeature.linkedView.firstStepInstructions.cancelButton'
        ),
      };
    } else {
      this.linkedViewFirstConfig = null;
    }
  }

  toggleLinkedViewSecond(isShown: boolean) {
    if (isShown) {
      this.linkedViewSecondConfig = {
        id: SnackbarNames.LinkedViewSecondStep,
        content: this.translocoService.translate(
          'sharedGraphicalTakeoffFeature.linkedView.secondStepInstructions.content'
        ),
        type: 'snack-info',
        okBtnText: this.translocoService.translate(
          'sharedGraphicalTakeoffFeature.linkedView.secondStepInstructions.nextButton'
        ),
        cancelBtnText: this.translocoService.translate(
          'sharedGraphicalTakeoffFeature.linkedView.secondStepInstructions.cancelButton'
        ),
      };
    } else {
      this.linkedViewSecondConfig = null;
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
    this.toggleLinkedViewFirst(false);
    this.toggleLinkedViewSecond(false);
    this.toggleAnnotationMerge(false);
    this.toggleAnnotationSplit(false);
    this.toggleMultiPageRunSelect(false);
    this.toggleMultiPageRunInProgress(false);
    this.toggleMultiPageRunNoScale(false);
    this.toggleManageSymbolPoints(false);
  }

  toggleManageSymbolPoints(isShown: boolean) {
    if (isShown) {
      this.manageSymbolPointsConfig = {
        id: SnackbarNames.ManageSymbolPoints,
        content: this.translocoService.translate('symbolPoints.toast.drawCustomSymbolPointToastContent'),
        type: 'snack-info',
        cancelBtnText: this.translocoService.translate('symbolPoints.toast.cancelButton'),
      };
    } else {
      this.manageSymbolPointsConfig = null;
    }
  }

  toggleSelectEndpoint(isShown: boolean) {
    if (isShown) {
      this.selectEndpointSnackbarConfig = {
        id: SnackbarNames.SelectEndpoint,
        content: this.translocoService.translate(
          'sharedGraphicalTakeoffFeature.autoBranchingRoutes.snackbar.selectEndpoint'
        ),
        type: 'snack-info',
        cancelBtnText: this.translocoService.translate(
          'sharedGraphicalTakeoffFeature.autoBranchingRoutes.snackbar.cancelButton'
        ),
      };
    } else {
      this.selectEndpointSnackbarConfig = null;
    }
  }

  toggleCreateEndpointOnDrawing(isShown: boolean) {
    if (isShown) {
      this.createEndpointOnDrawingSnackbarConfig = {
        id: SnackbarNames.CreateEndpointOnDrawing,
        content: this.translocoService.translate(
          'sharedGraphicalTakeoffFeature.autoBranchingRoutes.snackbar.createEndpointOnDrawing'
        ),
        type: 'snack-info',
        cancelBtnText: this.translocoService.translate(
          'sharedGraphicalTakeoffFeature.autoBranchingRoutes.snackbar.cancelButton'
        ),
      };
    } else {
      this.createEndpointOnDrawingSnackbarConfig = null;
    }
  }
}
