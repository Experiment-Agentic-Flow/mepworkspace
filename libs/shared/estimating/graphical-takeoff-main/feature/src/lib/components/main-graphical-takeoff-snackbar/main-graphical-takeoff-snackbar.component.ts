import { Component, computed, inject } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { NOT_SET_SCALE_ID } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { LinkedViewStep } from '@hcworkspace/shared/estimating/drawing-views/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasToolSource, patternSearchToolName } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedUserInterfaceMepSnackbarModule, SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-main-graphical-takeoff-snackbar',
  imports: [SharedUserInterfaceMepSnackbarModule],
  template: `
    @if (config(); as config) {
      <mep-snackbar [config]="config" />
    }
  `,
})
export class MainGraphicalTakeoffSnackbarComponent {
  private readonly annotationsApi = inject(AnnotationsApi);
  private readonly drawingsApi = inject(DrawingsApi);
  private readonly sharedGraphicalTakeoffApi = inject(SharedGraphicalTakeoffApi);
  private readonly translocoService = inject(TranslocoService);

  readonly config = computed((): SnackbarConfig => {
    if (this.sharedGraphicalTakeoffApi.mergeMode()) {
      return {
        id: 'annotationMerge',
        content: this.translocoService.translate('graphicalTakeoff.annotationMergeToast.toastContent'),
        type: 'snack-info',
        cancelBtnText: this.translocoService.translate('graphicalTakeoff.annotationMergeToast.cancelButton'),
        onCancel: () => this.sharedGraphicalTakeoffApi.setMergeMode(false),
      };
    }

    if (this.sharedGraphicalTakeoffApi.splitMode()) {
      return {
        id: 'annotationSplit',
        content: this.translocoService.translate('graphicalTakeoff.annotationSplitToast.toastContent'),
        type: 'snack-info',
        cancelBtnText: this.translocoService.translate('graphicalTakeoff.annotationSplitToast.cancelButton'),
        onCancel: () => this.sharedGraphicalTakeoffApi.setSplitMode(false),
      };
    }

    if (this.sharedGraphicalTakeoffApi.isSelectingEndpointOnDrawing()) {
      return {
        id: 'selectEndpoint',
        content: this.translocoService.translate(
          'sharedGraphicalTakeoffFeature.autoBranchingRoutes.snackbar.selectEndpoint'
        ),
        type: 'snack-info',
        cancelBtnText: this.translocoService.translate(
          'sharedGraphicalTakeoffFeature.autoBranchingRoutes.snackbar.cancelButton'
        ),
        onCancel: () => this.sharedGraphicalTakeoffApi.cancelSelectEndpointMode(),
      };
    }

    if (this.sharedGraphicalTakeoffApi.isCreatingEndpointOnDrawing()) {
      return {
        id: 'createEndpointOnDrawing',
        content: this.translocoService.translate(
          'sharedGraphicalTakeoffFeature.autoBranchingRoutes.snackbar.createEndpointOnDrawing'
        ),
        type: 'snack-info',
        cancelBtnText: this.translocoService.translate(
          'sharedGraphicalTakeoffFeature.autoBranchingRoutes.snackbar.cancelButton'
        ),
        onCancel: () => this.sharedGraphicalTakeoffApi.cancelCreateEndpointOnDrawing(),
      };
    }

    const multiPageRunInfo = this.sharedGraphicalTakeoffApi.multiPageRunInfo();
    if (multiPageRunInfo) {
      const selectedDrawing = this.drawingsApi.selectedDrawing();
      return {
        id: 'multiPageRun',
        content: this.translocoService.translate(
          selectedDrawing.id === multiPageRunInfo.revisionId
            ? 'sharedAnnotations.multiPageRun.toast.toastContent'
            : !selectedDrawing.scaleId || selectedDrawing.scaleId === NOT_SET_SCALE_ID
              ? 'sharedAnnotations.multiPageRun.toast.noScale'
              : 'sharedAnnotations.multiPageRun.toast.multiPageRunInprogress'
        ),
        type: 'snack-info',
        cancelBtnText: this.translocoService.translate('sharedAnnotations.multiPageRun.toast.cancelButton'),
        onCancel: () => this.sharedGraphicalTakeoffApi.cancelRun(false),
      };
    }

    const canvasTool = this.sharedGraphicalTakeoffApi.canvasTool();
    if (canvasTool?.name === AnnotationGroupType.linkedView) {
      if (canvasTool.currentStep === LinkedViewStep.started) {
        return {
          id: 'linkedViewFirstStep',
          content: this.translocoService.translate(
            'sharedGraphicalTakeoffFeature.linkedView.firstStepInstructions.content'
          ),
          type: 'snack-info',
          cancelBtnText: this.translocoService.translate(
            'sharedGraphicalTakeoffFeature.linkedView.firstStepInstructions.cancelButton'
          ),
          onCancel: () => this.sharedGraphicalTakeoffApi.cancelRun(false),
        };
      }

      if (canvasTool.currentStep === LinkedViewStep.firstLinkAdded) {
        return {
          id: 'linkedViewSecondStep',
          content: this.translocoService.translate(
            'sharedGraphicalTakeoffFeature.linkedView.secondStepInstructions.content'
          ),
          type: 'snack-info',
          okBtnText: this.translocoService.translate(
            'sharedGraphicalTakeoffFeature.linkedView.secondStepInstructions.nextButton'
          ),
          onOk: () => {
            const tool = this.sharedGraphicalTakeoffApi.canvasTool();
            if (tool && 'paused' in tool) {
              this.sharedGraphicalTakeoffApi.setCanvasTool({ ...tool, paused: false }, false);
            }
          },
          cancelBtnText: this.translocoService.translate(
            'sharedGraphicalTakeoffFeature.linkedView.secondStepInstructions.cancelButton'
          ),
          onCancel: () => this.sharedGraphicalTakeoffApi.cancelRun(false),
        };
      }
    }

    if (canvasTool?.name === patternSearchToolName && canvasTool.source === CanvasToolSource.customSymbolPoint) {
      return {
        id: 'manageSymbolPoints',
        content: this.translocoService.translate('symbolPoints.toast.drawCustomSymbolPointToastContent'),
        type: 'snack-info',
        cancelBtnText: this.translocoService.translate('symbolPoints.toast.cancelButton'),
        onCancel: () => this.sharedGraphicalTakeoffApi.cancelRun(false),
      };
    }

    const takeoffInProgress = this.sharedGraphicalTakeoffApi.takeoffInProgress();
    if (takeoffInProgress) {
      return {
        id: 'takeoffInProgressSnackbar',
        content: this.translocoService.translate(
          takeoffInProgress.isLinkToEstimatingStep
            ? 'sharedAnnotations.linkTakeoff.linkToEstimatingToast'
            : 'sharedAnnotations.linkTakeoff.drawNewAnnotationAndCommit'
        ),
        type: 'snack-info' as const,
        cancelBtnText: this.translocoService.translate('sharedAnnotations.linkTakeoff.cancel'),
        onCancel: () => this.sharedGraphicalTakeoffApi.cancelRun(false),
      };
    }

    const selectedAnnotationGroupsCount = this.annotationsApi.selectedAnnotationGroups().length;
    if (selectedAnnotationGroupsCount > 1) {
      return {
        id: 'multipleAnnotationGroupsSelectedSnackbar',
        content: `${selectedAnnotationGroupsCount} ${this.translocoService.translate(
          'sharedGraphicalTakeoffFeature.annotationGroupsSelected'
        )}`,
        type: 'snack-info',
      };
    }

    return undefined;
  });
}
