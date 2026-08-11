import {
  AfterViewInit,
  Component,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { DrawingCompareServiceConfig } from '@hcworkspace/shared/estimating/drawing-compare/data-access';
import { DrawingCompareMode } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareFacade } from '@hcworkspace/shared/estimating/drawing-compare/data-access';
import { DrawingsApi, VersionDrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import {
  Drawing,
  DrawingOverlay,
  TransformMatrix,
  VersionDrawingRequestStatus,
} from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { DrawingCompareManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { GraphicalTakeoffKeyboardShortcutConfig } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { defaultDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService } from '@jsverse/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { Guid } from 'guid-typescript';
import { Subject } from 'rxjs';
import { filter, skip, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { DrawingCompareSnackbarService } from '../../services/drawing-compare-snackbar-service';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';

@Component({
  selector: 'mep-drawing-compare-align-v2-container',
  templateUrl: './drawing-compare-align-v2-container.component.html',
  styleUrls: ['./drawing-compare-align-v2-container.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DrawingCompareAlignV2ContainerComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('saveOverlayModal') modal: DxPopupComponent;

  @Output() deactivateDrawingCompare = new EventEmitter<{ success?: boolean; message: string }>();
  @Output() toggleSpinner = new EventEmitter<boolean>();

  currentInitialDrawingColor: string | undefined = undefined;
  currentRevisedDrawingColor: string | undefined = undefined;
  private MANUAL_ALIGN_CANVAS_BACKGROUND_COLOR = '#E0E1E9';
  private DEFAULT_CANVAS_BACKGROUND_COLOR = 'white';
  private readonly MANUAL_ALIGN_PANEL_OFFSET = 208; // Panel width (192px) + left margin (16px)

  estimateId = '';
  isInManualAlignMode = false;
  drawingCompareMode: DrawingCompareMode = null;
  canCopyAllAnnotations = false;

  currentMatrix: TransformMatrix = null;
  unsubscribe$ = new Subject<void>();
  transformationIsOnlyXandY = false;
  modalParameters: any;
  readonly keyboardShortcutsDataSource = [this.keyboardShortcutConfig.undo];
  readonly drawingCompareConfig = this.drawingCompareFacade.drawingCompareConfig;
  versus: string = this.translocoService.translate(`sharedDrawingCompareFeature.alignment.versusAbbreviation`);
  refreshDrawingsInProgress = false;
  readonly manualAlignTransform$ = this.drawingCompareManager.manualAlignTransform$;
  private currentManualAlignTransform: {
    offsetX: number;
    offsetY: number;
    rotation: number;
    width: number;
    height: number;
  } | null = null;
  userCompanySettings = this.sharedUserCompanySettingsApi.userCompanySettings;

  userId: string;

  constructor(
    private drawingCompareServiceConfig: DrawingCompareServiceConfig,
    private drawingCompareManager: DrawingCompareManager,
    private dialogService: MepDialogService,
    private drawingCompareFacade: DrawingCompareFacade,
    private drawingsApi: DrawingsApi,
    private estimatesApi: EstimatesApi,
    private keyboardShortcutConfig: GraphicalTakeoffKeyboardShortcutConfig,
    private translocoService: TranslocoService,
    private versionDrawingsApi: VersionDrawingsApi,
    public snackbarService: DrawingCompareSnackbarService,
    private sharedUserCompanySettingsApi: SharedUserCompanySettingsApi,
    private userSettingsApi: UserSettingsApi
  ) {
    this.drawingCompareFacade.resetDrawingCompareMatrix();
    this.drawingCompareMode = DrawingCompareMode.auto;

    this.estimatesApi.selectedEstimateId$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedEstimateId: string) => {
      this.estimateId = selectedEstimateId;
      this.versionDrawingsApi.createVersionDrawingHub(this.estimateId);
    });
  }

  ngOnInit(): void {
    this.canCopyAllAnnotations =
      !this.drawingCompareConfig()?.revisedDrawing?.hasAnnotations &&
      !(this.drawingCompareConfig()?.revisedDrawing?.versionNumber > 1);

    this.snackbarService.hideAllSnackbars();

    // Subscribe to manual align transform to cache current values
    this.manualAlignTransform$.pipe(takeUntil(this.unsubscribe$)).subscribe((transform) => {
      this.currentManualAlignTransform = transform;
    });

    this.drawingCompareFacade.drawingCompareMatrix$
      .pipe(takeUntil(this.unsubscribe$), skip(1), withLatestFrom(this.drawingCompareFacade.isDrawingAlignError$))
      .subscribe(([matrix, isDrawingAlignError]) => {
        let returnedMatrix = <any>{ ...matrix };
        if (!returnedMatrix || Object.keys(returnedMatrix).length === 0) {
          returnedMatrix = { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
        }

        this.setCurrentOverlayColors();

        this.drawingCompareManager.setCanvasBackgroundColor(this.DEFAULT_CANVAS_BACKGROUND_COLOR).then(() => {
          this.drawingCompareManager
            .setOverlayImage({
              overlayDrawingPath:
                this.drawingCompareConfig().revisedDrawing.imagePath ||
                this.drawingCompareConfig().revisedDrawing.pngPath,
              overlayMatrix: returnedMatrix,
              invertOverlayMatrix: false,
              overlayColor: this.currentRevisedDrawingColor,
              activeColor: this.currentInitialDrawingColor,
              overlayOpacity: 1,
              activeOpacity: 1,
              overlayRotation: this.drawingCompareConfig().originalDrawing.rotation || 0,
            })
            .then(() => {
              if (this.isInManualAlignMode) {
                // Zoom out and shift right so the drawing is visible to the right of the overlay-canvas-controls panel.
                this.drawingCompareManager.adjustViewportForPanel(this.MANUAL_ALIGN_PANEL_OFFSET);
              } else {
                // Center and fit the overlay image into the viewport
                this.drawingCompareManager.fitAndCenterImage();
              }
            })
            .catch(() => {
              console.error('Setting overlay image on canvas failed.');
            });
          //The spinner will be turned off in the case of realign mode in the onDrawingsRealigned method after the overlay is saved
          if (!this.drawingCompareConfig()?.realignMode) {
            this.toggleSpinner.emit(false);
          }
        });

        this.currentMatrix = returnedMatrix;

        if (!isDrawingAlignError) {
          if (this.drawingCompareMode === DrawingCompareMode.auto) {
            this.snackbarService.toggleAutoAlignSuccess(true);
          } else if (this.drawingCompareMode === DrawingCompareMode.manual) {
            this.drawingCompareConfig()?.realignMode
              ? this.snackbarService.toggleRealignSuccess(true)
              : this.snackbarService.toggleManualAlignSuccess(true);
          }
        }
      });

    this.versionDrawingsApi.requestsInProgress$.pipe(takeUntil(this.unsubscribe$)).subscribe((requestsInProgress) => {
      if (requestsInProgress.length > 0 && requestsInProgress.filter((r) => r.status === null).length === 0) {
        if (requestsInProgress[0].status === VersionDrawingRequestStatus.CompletedSuccessfully) {
          this.drawingsApi.refreshDrawings(this.estimateId);
          this.refreshDrawingsInProgress = true;
        } else {
          this.drawingsApi.selectDrawing(this.drawingCompareConfig().originalDrawing.id);
          this.deactivateDrawingCompareMode(false);
        }
        this.versionDrawingsApi.orchestrateCopyAnnotationsToNewDrawingsCompleted();
      }
    });

    this.drawingsApi.allActiveDrawings$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      if (this.refreshDrawingsInProgress) {
        //wait for drawings to refresh before deactivating drawing compare mode
        this.refreshDrawingsInProgress = false;
        this.drawingsApi.selectDrawing(this.drawingCompareConfig().originalDrawing.id);
        this.deactivateDrawingCompareMode(true);
      }
    });

    this.drawingCompareFacade.manualAlignmentInProgress$.pipe(takeUntil(this.unsubscribe$)).subscribe((inProgress) => {
      if (inProgress) {
        this.toggleSpinner.emit(true);
        this.configureManualAlignView();
      }
    });
  }

  ngAfterViewInit() {
    if (this.drawingCompareConfig()?.realignMode) {
      this.drawingCompareFacade.startManualAlignment();
    } else {
      this.automaticallyAlignDrawings();
    }
  }

  async configureManualAlignView() {
    this.drawingCompareManager.removeOverlayImage();
    //stop expression changed error
    setTimeout(() => (this.isInManualAlignMode = true));

    this.snackbarService.hideAllSnackbars();
    this.drawingCompareMode = DrawingCompareMode.manual;
    this.setCurrentOverlayColors();
    this.drawingCompareManager.setBackgroundImageColor(this.currentInitialDrawingColor);
    await this.drawingCompareManager.addManualAlignImageToCanvas(
      this.drawingCompareConfig().revisedDrawing.imagePath || this.drawingCompareConfig().revisedDrawing.pngPath,
      this.currentRevisedDrawingColor,
      this.currentInitialDrawingColor
    );
    // Set background color last so it is not overridden by background re-renders
    // triggered by the overlay color changes above (via afterDefaultImageLoadedCallback$).
    await this.drawingCompareManager.setCanvasBackgroundColor(this.MANUAL_ALIGN_CANVAS_BACKGROUND_COLOR);
    // Zoom out and shift right so the drawing starts to the right of the overlay-canvas-controls panel.
    // Panel width (192px) + left margin (16px) = 208px.
    this.drawingCompareManager.adjustViewportForPanel(208);
    this.toggleSpinner.emit(false);
  }

  getBaseMatrix(matrix: TransformMatrix): string {
    if (!matrix) {
      return null;
    }
    // return the matrix in the specific order needed by the service
    return [matrix.a, matrix.c, matrix.tx, matrix.b, matrix.d, matrix.ty, 0, 0, 1].join(',');
  }

  automaticallyAlignDrawings() {
    this.drawingCompareFacade.automaticallyAlignDrawings(
      this.drawingCompareConfig().originalDrawing.pngPath,
      this.drawingCompareConfig().revisedDrawing.pngPath,
      this.drawingCompareServiceConfig.drawingCompareSettings.drawingCompareFeatureCount,
      this.drawingCompareServiceConfig.drawingCompareSettings.drawingCompareFeaturePercent,
      this.getBaseMatrix(this.drawingCompareConfig().originalDrawing.transformMatrix),
      -this.drawingCompareConfig().originalDrawing.rotation
    );
  }

  onCancelDrawingCompareMode() {
    this.deactivateDrawingCompareMode(null);
    this.drawingCompareFacade.realignDrawingDeactivated();
  }

  deactivateDrawingCompareMode(success?: boolean): void {
    let message = null;

    if (success) {
      message = this.translocoService.translate(`sharedDrawingCompareFeature.alignment.completeMsg`);
    } else if (success === false) {
      message = this.translocoService.translate(`sharedDrawingCompareFeature.alignment.failedMsg`);
    }

    this.drawingCompareFacade.drawingCompareDeactivated();
    this.deactivateDrawingCompare.emit({ success, message });
    this.snackbarService.hideAllSnackbars();
  }

  onCopyAllAnnotations() {
    const { originalDrawing, revisedDrawing } = this.drawingCompareConfig();
    if (originalDrawing.id && revisedDrawing.id && originalDrawing.name && this.currentMatrix) {
      this.saveOverlayColorsToUserSettings();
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
      this.deactivateDrawingCompareMode(false);
    }
  }

  onSaveOverlay() {
    this.modalParameters = {
      title: this.translocoService.translate(`sharedDrawingCompareFeature.saveOverlayModal.title`),
      submitButtonIsEnabled: this.saveOverlaySubmitButtonIsEnabled,
      primaryCallback: this.modalCallback.bind(this),
      secondaryCallback: this.modalHide.bind(this),
      input: this.getOverlayName(),
      existingOverlays$: this.drawingsApi.drawingOverlays$,
    };
  }

  private getOverlayName() {
    const getFullname = (drawing: Drawing) => {
      return drawing.numberText ? `${drawing.numberText} - ${drawing.name}` : drawing.name;
    };

    const { originalDrawing, revisedDrawing } = this.drawingCompareConfig();
    return `${getFullname(originalDrawing)} ${this.versus} ${getFullname(revisedDrawing)}`;
  }

  onDrawingsRealigned() {
    this.saveOverlayColorsToUserSettings();

    this.drawingsApi.drawingOverlays$.pipe(take(1)).subscribe((drawingOverlays) => {
      const existingOverlay = drawingOverlays.find((overlay) => {
        return (
          overlay.initialDrawingId === this.drawingCompareConfig().originalDrawing.id &&
          overlay.revisedDrawingId === this.drawingCompareConfig().revisedDrawing.id
        );
      });

      if (!existingOverlay) {
        console.warn('Existing overlay not found during realignment check.');
        this.toggleSpinner.emit(false);
        this.deactivateDrawingCompareMode(false);
        return;
      }

      const realignedOverlay = {
        id: existingOverlay.id,
        initialDrawingMatrix: this.drawingCompareConfig().originalDrawing.transformMatrix,
        revisedDrawingMatrix: this.currentMatrix,
      } as Partial<DrawingOverlay>;

      this.drawingsApi.drawingsRealigned$
        .pipe(
          filter((res) => !!res),
          take(1)
        )
        .subscribe((drawingsRealigned) => {
          if (drawingsRealigned) {
            setTimeout(() => {
              this.deactivateDrawingCompareMode(true);
              this.drawingCompareFacade.realignDrawingDeactivated();
              this.toggleSpinner.emit(false);
            });
          }
        });

      this.drawingsApi.realignDrawingOverlay(realignedOverlay);
      this.drawingsApi.updateDrawingMatrix(this.drawingCompareConfig().revisedDrawing.id, this.currentMatrix);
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
          overlay.initialDrawingId === this.drawingCompareConfig().originalDrawing.id &&
          overlay.revisedDrawingId === this.drawingCompareConfig().revisedDrawing.id
        );
      });

      if (overlayExists) {
        this.modal.instance.hide();
        const confirmDialog = this.dialogService.customDialog({
          ...defaultDialogOptions,
          message: this.translocoService.translate(
            `sharedDrawingCompareFeature.alignment.deleteExistingOverlayMessage`
          ),
          primaryButtonText: this.translocoService.translate(
            `sharedDrawingCompareFeature.alignment.scaleChangeNotification.okButton`
          ),
          secondaryButtonText: this.translocoService.translate(
            `sharedDrawingCompareFeature.alignment.scaleChangeNotification.cancelButton`
          ),
        });

        confirmDialog.afterClosed$.subscribe((confirmed) => {
          if (confirmed) {
            this.saveOverlayColorsToUserSettings();
            this.drawingsApi.replaceDrawingOverlay(newOverlay);
          }
        });
      } else {
        this.saveOverlayColorsToUserSettings();
        this.drawingsApi.saveDrawingOverlay(newOverlay, false);
        this.modal.instance.hide();
      }
    });
  }

  private getOverlay(name: string) {
    this.setCurrentOverlayColors();
    const overlay: DrawingOverlay = {
      id: null,
      name: name,
      estimateId: this.estimateId,
      initialDrawingId: this.drawingCompareConfig().originalDrawing.id,
      initialDrawingPath:
        this.drawingCompareConfig().originalDrawing.imagePath || this.drawingCompareConfig().originalDrawing.pngPath,
      initialDrawingMatrix: this.drawingCompareConfig().originalDrawing.transformMatrix,
      initialDrawingColor: this.currentInitialDrawingColor,
      initialDrawingTransparency: 0, // this is 1.0 opacity
      revisedDrawingId: this.drawingCompareConfig().revisedDrawing.id,
      revisedDrawingPath:
        this.drawingCompareConfig().revisedDrawing.imagePath || this.drawingCompareConfig().revisedDrawing.pngPath,
      revisedDrawingMatrix: this.currentMatrix,
      revisedDrawingColor: this.currentRevisedDrawingColor,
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

  onManualAlignCancel() {
    this.toggleSpinner.emit(true);
    this.snackbarService.hideAllSnackbars();
    this.drawingCompareManager.removeManualAlignImage();
    this.isInManualAlignMode = false;

    this.drawingCompareFacade.cancelManualAlignment();

    if (this.drawingCompareConfig()?.realignMode) {
      this.onCancelDrawingCompareMode();
      return;
    }

    this.drawingCompareMode = DrawingCompareMode.auto;
    this.automaticallyAlignDrawings();
  }

  onManualAlignComplete() {
    this.toggleSpinner.emit(true);
    const matrix = this.drawingCompareManager.computeManualAlignTransformMatrix();

    if (this.drawingCompareConfig()?.realignMode) {
      this.drawingCompareFacade.completeManualAlignment(matrix);
      this.onDrawingsRealigned();
      return;
    }

    this.drawingCompareManager.removeManualAlignImage();
    this.isInManualAlignMode = false;

    this.drawingCompareFacade.completeManualAlignment(matrix);
  }

  onOverlayWidthChange(newWidth: number): void {
    const currentHeight = this.currentManualAlignTransform?.height ?? 0;
    this.drawingCompareManager.setManualAlignImageDimensions(newWidth, currentHeight);
  }

  onOverlayHeightChange(newHeight: number): void {
    const currentWidth = this.currentManualAlignTransform?.width ?? 0;
    this.drawingCompareManager.setManualAlignImageDimensions(currentWidth, newHeight);
  }

  onOverlayRotationChange(newRotation: number): void {
    this.drawingCompareManager.setManualAlignImageRotation(newRotation);
  }

  onInitialDrawingColorChange(color: string): void {
    this.currentInitialDrawingColor = color;
    this.drawingCompareManager.setBackgroundImageColor(color);
  }

  onRevisedDrawingColorChange(color: string): void {
    this.currentRevisedDrawingColor = color;

    if (this.isInManualAlignMode) {
      this.drawingCompareManager.setManualAlignImageColor(color);
    } else {
      this.drawingCompareManager.setOverlayImageColor(color);
    }
  }

  setCurrentOverlayColors(): void {
    this.currentInitialDrawingColor =
      this.currentInitialDrawingColor || this.userCompanySettings().overlaySettings?.initialDrawingColor;
    this.currentRevisedDrawingColor =
      this.currentRevisedDrawingColor || this.userCompanySettings().overlaySettings?.revisedDrawingColor;
  }

  saveOverlayColorsToUserSettings(): void {
    this.userSettingsApi.updateUserSettings('overlaySettings', {
      revisedDrawingColor: this.currentRevisedDrawingColor,
      initialDrawingColor: this.currentInitialDrawingColor,
    });
  }

  ngOnDestroy() {
    this.versionDrawingsApi.disconnectVersionDrawingHub(this.estimateId);
    this.unsubscribe$.next();
  }
}
