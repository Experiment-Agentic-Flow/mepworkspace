import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, Signal, ViewChild } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationsConfig, AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Annotation, DrawingCompareConfig, DrawingCompareMode } from '@hcworkspace/shared/estimating/annotations/model';
import { ManualAlignStep } from '@hcworkspace/shared/estimating/drawing-compare/model';
import { DrawingsApi, VersionDrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import {
  DrawingOverlay,
  TransformMatrix,
  VersionDrawingRequestStatus,
} from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { GraphicalTakeoffKeyboardShortcutConfig } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import {
  CANVAS_CALLBACK_NAME,
  CanvasCommand,
  MiscFabricGroupType,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MepDialogService, defaultDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService } from '@ngneat/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { Guid } from 'guid-typescript';
import { Subject, combineLatest } from 'rxjs';
import { filter, skip, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { FeatureFlags } from '../../../../../drawing-compare-flags';
import { DrawingCompareSnackbarService } from '../../services/drawing-compare-snackbar-service';

@Component({
  selector: 'mep-drawing-compare-align-container',
  templateUrl: './drawing-compare-align-container.component.html',
  styleUrls: ['./drawing-compare-align-container.component.scss'],
})
export class DrawingCompareAlignContainerComponent implements OnInit, OnDestroy {
  @ViewChild('saveOverlayModal') modal: DxPopupComponent;

  @Output() deactivateDrawingCompare = new EventEmitter<{ success?: boolean; message: string }>();
  @Output() toggleSpinner = new EventEmitter<boolean>();

  @Input() drawingCompareConfig: DrawingCompareConfig;

  activeCommand: CanvasCommand = null;
  estimateId = null;
  manualAlignStep1Annotations: Annotation[] = [];
  manualAlignStep2Annotations: Annotation[] = [];
  isInManualAlignMode = false;
  manualAlignStep: ManualAlignStep = null;
  drawingCompareMode: DrawingCompareMode = null;
  canCopyAllAnnotations = false;

  currentMatrix: TransformMatrix = null;
  unsubscribe$ = new Subject<void>();
  transformationIsOnlyXandY = false;
  isNextBtnDisabled = true;
  modalParameters: any;
  readonly keyboardShortcutsDataSource = [this.keyboardShortcutConfig.undo];
  private readonly featureDrawingVersioningSagaEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_LC_DrawingVersioningSaga
  );
  versus: string = this.translocoService.translate(`sharedAnnotations.drawingCompare.versusAbbreviation`);
  refreshDrawingsInProgress = false;

  userId: string;

  constructor(
    private annotationsApi: AnnotationsApi,
    private annotationsConfig: AnnotationsConfig,
    private annotationsFacade: AnnotationsFacade,
    private canvasManager: CanvasManager,
    private dialogService: MepDialogService,
    private drawingsApi: DrawingsApi,
    private estimatesApi: EstimatesApi,
    private featureFlagsApi: FeatureFlagsApi,
    private keyboardShortcutConfig: GraphicalTakeoffKeyboardShortcutConfig,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private translocoService: TranslocoService,
    private versionDrawingsApi: VersionDrawingsApi,
    public snackbarService: DrawingCompareSnackbarService
  ) {
    this.annotationsFacade.resetDrawingCompareMatrix();
    this.drawingCompareMode = DrawingCompareMode.auto;

    this.handleCancelRunSuccess();

    this.estimatesApi.selectedEstimateId$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedEstimateId: string) => {
      this.estimateId = selectedEstimateId;
    });

    this.annotationsApi.currentAnnotation$.pipe(takeUntil(this.unsubscribe$)).subscribe((annotationGroup) => {
      if (this.manualAlignStep === ManualAlignStep.step1) {
        this.manualAlignStep1Annotations = annotationGroup?.annotations || [];
        this.isNextBtnDisabled = this.manualAlignStep1Annotations.length !== 2;
      }
      if (this.manualAlignStep === ManualAlignStep.step2) {
        this.manualAlignStep2Annotations = annotationGroup?.annotations || [];
        this.isNextBtnDisabled = this.manualAlignStep2Annotations.length !== 2;
      }
    });
  }

  ngOnInit(): void {
    this.canCopyAllAnnotations =
      !this.drawingCompareConfig?.revisedDrawing?.hasAnnotations &&
      !(this.drawingCompareConfig?.revisedDrawing?.versionNumber > 1);

    this.snackbarService.hideAllSnackbars();

    if (this.drawingCompareConfig?.realignMode) {
      this.isInManualAlignMode = true;
      const realignMatrix = { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
      this.canvasManager.loadDrawingsForCompare(this.drawingCompareConfig, realignMatrix).then((loaded) => {
        if (loaded) {
          this.toggleSpinner.emit(false);
        } else {
          this.onCancelDrawingCompareMode();
        }
        this.onActivateManualAlignMode();
        this.currentMatrix = realignMatrix;
      });
    } else {
      this.automaticallyAlignDrawings();
    }

    this.annotationsFacade.drawingCompareMatrix$
      .pipe(takeUntil(this.unsubscribe$), skip(1), withLatestFrom(this.annotationsFacade.isDrawingAlignError$))
      .subscribe(([matrix, isDrawingAlignError]) => {
        let returnedMatrix = <any>{ ...matrix };
        if (!returnedMatrix || Object.keys(returnedMatrix).length === 0) {
          returnedMatrix = { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
        }

        //invert the matrix skew if manual compare this is to make sure the drawing rotates in the correct direction
        if (this.drawingCompareMode === DrawingCompareMode.manual && returnedMatrix) {
          returnedMatrix.b = -returnedMatrix.b;
          returnedMatrix.c = -returnedMatrix.c;
        }

        this.canvasManager.loadDrawingsForCompare(this.drawingCompareConfig, returnedMatrix).then((loaded) => {
          if (loaded) {
            this.toggleSpinner.emit(false);
          } else {
            this.onCancelDrawingCompareMode();
          }
        });
        this.currentMatrix = returnedMatrix;

        if (!isDrawingAlignError) {
          if (this.drawingCompareMode === DrawingCompareMode.auto) {
            this.snackbarService.toggleAutoAlignSuccess(true);
          } else if (this.drawingCompareMode === DrawingCompareMode.manual) {
            this.drawingCompareConfig?.realignMode
              ? this.snackbarService.toggleRealignSuccess(true)
              : this.snackbarService.toggleManualAlignSuccess(true);
          }
        }
      });

    if (this.featureDrawingVersioningSagaEnabled()) {
      this.versionDrawingsApi.requestsInProgress$.pipe(takeUntil(this.unsubscribe$)).subscribe((requestsInProgress) => {
        if (requestsInProgress.length > 0 && requestsInProgress.filter((r) => r.status === null).length === 0) {
          if (requestsInProgress[0].status === VersionDrawingRequestStatus.CompletedSuccessfully) {
            this.drawingsApi.refreshDrawings(this.estimateId);
            this.refreshDrawingsInProgress = true;
          } else {
            this.drawingsApi.selectDrawing(this.drawingCompareConfig.originalDrawing.id);
            this.deactivateDrawingCompareMode(false);
          }
          this.versionDrawingsApi.orchestrateCopyAnnotationsToNewDrawingsCompleted();
        }
      });
    }

    this.drawingsApi.allActiveDrawings$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      if (this.refreshDrawingsInProgress) {
        //wait for drawings to refresh before deactivating drawing compare mode
        this.refreshDrawingsInProgress = false;
        this.drawingsApi.selectDrawing(this.drawingCompareConfig.originalDrawing.id);
        this.deactivateDrawingCompareMode(true);
      }
    });
  }

  getBaseMatrix(matrix: TransformMatrix): string {
    if (!matrix) {
      return null;
    }
    // return the matrix in the specific order needed by the service
    return [matrix.a, matrix.c, matrix.tx, matrix.b, matrix.d, matrix.ty, 0, 0, 1].join(',');
  }

  automaticallyAlignDrawings() {
    this.annotationsFacade.automaticallyAlignDrawings(
      this.drawingCompareConfig.originalDrawing.pngPath,
      this.drawingCompareConfig.revisedDrawing.pngPath,
      this.annotationsConfig.drawingCompareSettings.drawingCompareFeatureCount,
      this.annotationsConfig.drawingCompareSettings.drawingCompareFeaturePercent,
      this.getBaseMatrix(this.drawingCompareConfig.originalDrawing.transformMatrix),
      -this.drawingCompareConfig.originalDrawing.rotation
    );
  }

  onCancelDrawingCompareMode() {
    this.deactivateDrawingCompareMode(null);
  }

  deactivateDrawingCompareMode(success?: boolean): void {
    let message = null;

    if (success) {
      message = this.translocoService.translate(`sharedAnnotations.drawingCompare.completeMsg`);
    } else if (success === false) {
      message = this.translocoService.translate(`sharedAnnotations.drawingCompare.failedMsg`);
    }

    this.deactivateDrawingCompare.emit({ success, message });
    this.snackbarService.hideAllSnackbars();
  }

  onActivateManualAlignMode() {
    this.resetManualAlignValues();
    this.isInManualAlignMode = true;
    this.snackbarService.hideAllSnackbars();
    this.snackbarService.toggleManualAlignStepOne(true);
    this.drawingCompareMode = DrawingCompareMode.manual;
    this.manualAlignStep = ManualAlignStep.step1;
    this.canvasManager.activateManualAlignmentMode();
    this.sharedGraphicalTakeoffApi.setCanvasTool({ name: MiscFabricGroupType.manualDrawingAlign }, false);
  }

  onCopyAllAnnotations() {
    const { originalDrawing, revisedDrawing } = this.drawingCompareConfig;
    if (originalDrawing.id && revisedDrawing.id && originalDrawing.name && this.currentMatrix) {
      if (this.featureDrawingVersioningSagaEnabled()) {
        this.toggleSpinner.emit(true);
        this.versionDrawingsApi.orchestrateCopyAnnotations([
          {
            correlationId: Guid.create().toString(),
            originalDrawingId: originalDrawing.id,
            revisedDrawingId: revisedDrawing.id,
            transformMatrix: this.currentMatrix,
            estimateId: this.estimateId,
            status: null,
          },
        ]);
      } else {
        const overlay = this.getOverlay(
          this.drawingCompareConfig.originalDrawing.name +
            ' ' +
            this.versus +
            ' ' +
            this.drawingCompareConfig.revisedDrawing.name
        );
        this.saveOverlayAndCopyAnnotations(overlay, originalDrawing, revisedDrawing);
      }
    } else {
      this.deactivateDrawingCompareMode(false);
    }
  }

  private copyAnnotations(originalDrawing, revisedDrawing) {
    this.toggleSpinner.emit(true);
    this.drawingsApi.createDrawingVersion(originalDrawing.id, revisedDrawing.id, this.currentMatrix);
    this.annotationsFacade.cloneAndUnlinkAnnotations(originalDrawing.id, revisedDrawing.id);

    combineLatest([
      this.annotationsFacade.isCloneAndUnlinkAnnotationsComplete$,
      this.annotationsFacade.isCloneAndUnlinkAnnotationsError$,
      this.drawingsApi.isDrawingsLoaded$,
    ])
      .pipe(
        filter(
          ([cloneUnlinkDone, cloneAndUnlinkAnnotationsFailed, drawingsLoaded]) =>
            (cloneUnlinkDone || cloneAndUnlinkAnnotationsFailed) && drawingsLoaded
        ),
        take(1)
      )
      .subscribe(([cloneUnlinkDone, cloneAndUnlinkAnnotationsFailed, drawingsLoaded]) => {
        this.drawingsApi.selectDrawing(originalDrawing.id);
        this.deactivateDrawingCompareMode(cloneUnlinkDone);
      });
  }

  private saveOverlayAndCopyAnnotations(newOverlay, originalDrawing, revisedDrawing) {
    this.drawingsApi.drawingOverlays$.pipe(take(1)).subscribe((drawingOverlays) => {
      const overlayExists = drawingOverlays.some((overlay) => {
        return overlay.initialDrawingId === revisedDrawing.id || overlay.revisedDrawingId === revisedDrawing.id;
      });

      if (overlayExists) {
        const confirmDialog = this.dialogService.customDialog({
          ...defaultDialogOptions,
          dialogWidth: '400px',
          message: `${this.translocoService.translate(
            `sharedAnnotations.drawingCompare.deleteAllOverlaysForDrawingMessagePart1`
          )} "${revisedDrawing.name}" ${this.translocoService.translate(
            `sharedAnnotations.drawingCompare.deleteAllOverlaysForDrawingMessagePart2`
          )}`,
          primaryButtonText: this.translocoService.translate(
            `sharedAnnotations.drawingCompare.scaleChangeNotificationMsg.okButton`
          ),
          secondaryButtonText: this.translocoService.translate(
            `sharedAnnotations.drawingCompare.scaleChangeNotificationMsg.cancelButton`
          ),
        });
        confirmDialog.afterClosed$.subscribe((confirmed) => {
          if (confirmed) {
            this.drawingsApi.saveDrawingOverlay(newOverlay, true);
            this.copyAnnotations(originalDrawing, revisedDrawing);
          }
        });
      } else {
        this.drawingsApi.saveDrawingOverlay(newOverlay, true);
        this.copyAnnotations(originalDrawing, revisedDrawing);
      }
    });
  }

  onManualAlignmentComplete() {
    const points = [];

    const originalDrawingCoordsPoint1 = {
      x: this.manualAlignStep1Annotations[0].left,
      y: this.manualAlignStep1Annotations[0].top,
    };
    const originalDrawingCoordsPoint2 = {
      x: this.manualAlignStep1Annotations[1].left,
      y: this.manualAlignStep1Annotations[1].top,
    };
    const revisedDrawingCoordsPoint1 = {
      x: this.manualAlignStep2Annotations[0].left,
      y: this.manualAlignStep2Annotations[0].top,
    };
    const revisedDrawingCoordsPoint2 = {
      x: this.manualAlignStep2Annotations[1].left,
      y: this.manualAlignStep2Annotations[1].top,
    };

    points.push({ key: 'a', value: originalDrawingCoordsPoint1.x });
    points.push({ key: 'b', value: originalDrawingCoordsPoint1.y });
    points.push({ key: 'c', value: originalDrawingCoordsPoint2.x });
    points.push({ key: 'd', value: originalDrawingCoordsPoint2.y });
    points.push({ key: 'e', value: revisedDrawingCoordsPoint1.x });
    points.push({ key: 'f', value: revisedDrawingCoordsPoint1.y });
    points.push({ key: 'g', value: revisedDrawingCoordsPoint2.x });
    points.push({ key: 'h', value: revisedDrawingCoordsPoint2.y });

    this.annotationsFacade.manuallyAlignDrawings(points);

    this.snackbarService.hideAllSnackbars();
    this.toggleSpinner.emit(true);
    this.isInManualAlignMode = false;
    this.canvasManager.endRun(false);
  }

  onManualAlignNextClick() {
    if (this.manualAlignStep === ManualAlignStep.step2) {
      this.onManualAlignmentComplete();
    } else {
      this.onActivateStep2ManualAlignMode();
    }
  }

  onSaveOverlay() {
    this.modalParameters = {
      title: this.translocoService.translate(`sharedGraphicalTakeoffFeature.saveOverlayModal.title`),
      submitButtonIsEnabled: this.saveOverlaySubmitButtonIsEnabled,
      primaryCallback: this.modalCallback.bind(this),
      secondaryCallback: this.modalHide.bind(this),
      input:
        this.drawingCompareConfig.originalDrawing.name +
        ' ' +
        this.versus +
        ' ' +
        this.drawingCompareConfig.revisedDrawing.name,
      existingOverlays$: this.drawingsApi.drawingOverlays$,
    };
  }

  onRealignDrawingOverlay() {
    this.drawingsApi.drawingOverlays$.pipe(take(1)).subscribe(async (drawingOverlays) => {
      const existingOverlay = drawingOverlays.find((overlay) => {
        return (
          overlay.initialDrawingId === this.drawingCompareConfig.originalDrawing.id &&
          overlay.revisedDrawingId === this.drawingCompareConfig.revisedDrawing.id
        );
      });

      if (existingOverlay) {
        const realignedOverlay = {
          id: existingOverlay.id,
          initialDrawingMatrix: this.drawingCompareConfig.originalDrawing.transformMatrix,
          revisedDrawingMatrix: this.currentMatrix,
        } as Partial<DrawingOverlay>;

        this.drawingsApi.realignDrawingOverlay(realignedOverlay);
        this.drawingsApi.updateDrawingMatrix(this.drawingCompareConfig.revisedDrawing.id, this.currentMatrix);
        this.drawingsApi.drawingsRealigned$.pipe(take(2)).subscribe((drawingsRealigned) => {
          if (drawingsRealigned) {
            this.deactivateDrawingCompareMode(null);
          }
        });
      }
    });
  }

  saveOverlaySubmitButtonIsEnabled(input: string) {
    if (!input) {
      return false;
    }
    return input.trim().length > 0;
  }

  modalCallback(data) {
    const name = data.input;
    const newOverlay = this.getOverlay(name);

    this.drawingsApi.drawingOverlays$.pipe(take(1)).subscribe((drawingOverlays) => {
      const overlayExists = drawingOverlays.some((overlay) => {
        return (
          overlay.initialDrawingId === this.drawingCompareConfig.originalDrawing.id &&
          overlay.revisedDrawingId === this.drawingCompareConfig.revisedDrawing.id
        );
      });

      if (overlayExists) {
        this.modal.instance.hide();
        const confirmDialog = this.dialogService.customDialog({
          ...defaultDialogOptions,
          message: this.translocoService.translate(`sharedAnnotations.drawingCompare.deleteExistingOverlayMessage`),
          primaryButtonText: this.translocoService.translate(
            `sharedAnnotations.drawingCompare.scaleChangeNotificationMsg.okButton`
          ),
          secondaryButtonText: this.translocoService.translate(
            `sharedAnnotations.drawingCompare.scaleChangeNotificationMsg.cancelButton`
          ),
        });

        confirmDialog.afterClosed$.subscribe((confirmed) => {
          if (confirmed) {
            this.drawingsApi.replaceDrawingOverlay(newOverlay);
          }
        });
      } else {
        this.drawingsApi.saveDrawingOverlay(newOverlay, false);
        this.modal.instance.hide();
      }
    });
  }

  private getOverlay(name: string) {
    const overlay: DrawingOverlay = {
      id: null,
      name: name,
      estimateId: this.estimateId,
      initialDrawingId: this.drawingCompareConfig.originalDrawing.id,
      initialDrawingPath:
        this.drawingCompareConfig.originalDrawing.imagePath || this.drawingCompareConfig.originalDrawing.pngPath,
      initialDrawingMatrix: this.drawingCompareConfig.originalDrawing.transformMatrix,
      initialDrawingColor: '#A10000',
      initialDrawingTransparency: 0, // this is 1.0 opacity
      revisedDrawingId: this.drawingCompareConfig.revisedDrawing.id,
      revisedDrawingPath:
        this.drawingCompareConfig.revisedDrawing.imagePath || this.drawingCompareConfig.revisedDrawing.pngPath,
      revisedDrawingMatrix: this.currentMatrix,
      revisedDrawingColor: '#012394',
      revisedDrawingTransparency: 0, // this is 1.0 opacity
    };

    return overlay;
  }

  modalHide(data) {
    this.modal.instance.hide();
  }

  onModalShown() {
    setTimeout(() => {
      const elem = document.getElementById('overlayName') as HTMLElement;
      (elem as any).select();
    });
  }

  onModalHidden() {
    this.modalParameters.input = null;
  }

  onActivateStep2ManualAlignMode() {
    this.manualAlignStep = ManualAlignStep.step2;
    this.snackbarService.toggleManualAlignStepOne(false);
    this.snackbarService.toggleManualAlignStepTwo(true);
    this.isNextBtnDisabled = true;
    this.canvasManager.activateStep2ManualAlignmentMode();
  }

  cancelManualAlignMode() {
    this.toggleSpinner.emit(true);
    this.snackbarService.hideAllSnackbars();
    this.canvasManager.resetDrawingCompare();
    this.resetManualAlignValues();

    if (this.drawingCompareConfig?.realignMode) {
      this.onCancelDrawingCompareMode();
      return;
    }

    this.drawingCompareMode = DrawingCompareMode.auto;
    this.automaticallyAlignDrawings();
  }

  onManualAlignCancel() {
    //call cancel run to make sure the run is cancelled correctly.
    //the call back will then call cancelManualAlignMode
    this.canvasManager.cancelRun(false);
  }

  onToolSelected(command: CanvasCommand): void {
    if (!command) {
      return;
    }

    this.activeCommand = command;
  }

  onNotifyUser(event): void {
    if (event?.name === CANVAS_CALLBACK_NAME.nextOnDrawingCompareCallBack) {
      this.onManualAlignNextClick();
    }
  }

  private handleCancelRunSuccess() {
    this.sharedGraphicalTakeoffApi.cancelRunSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.cancelManualAlignMode();
    });
  }

  private resetManualAlignValues() {
    this.isInManualAlignMode = false;
    this.manualAlignStep1Annotations = [];
    this.manualAlignStep2Annotations = [];
    this.isNextBtnDisabled = true;
    this.manualAlignStep = null;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
