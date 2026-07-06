import { Component, effect, EventEmitter, Output, TemplateRef, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareFacade } from '@hcworkspace/shared/estimating/drawing-compare/data-access';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing, StatusType } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FeatureSnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoService } from '@jsverse/transloco';
import { filter, take } from 'rxjs/operators';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';

@Component({
  selector: 'mep-drawing-compare-setup-container',
  templateUrl: './drawing-compare-setup-container.component.html',
  styleUrls: ['./drawing-compare-setup-container.component.scss'],
  standalone: false,
})
export class DrawingCompareSetupContainerComponent {
  @Output() activateDrawingCompareMode = new EventEmitter<any>();

  @ViewChild('rightCanvasPanelTemplate') rightCanvasPanelTemplate: TemplateRef<any>;

  activeDrawing: Drawing;
  allActiveAndInactiveDrawings: Drawing[];
  isDrawingCompareListDialogVisible = false;

  newVersionConfig = {
    id: 'drawingNewVersion',
    type: 'snack-feature',
    okBtnText: this.translocoService.translate('sharedDrawingCompareFeature.drawingNewVersion.compareButton'),
  } as FeatureSnackbarConfig;

  revisedDrawingForCompare: Drawing;
  selectedEstimateId: string = null;
  showScaleChangeNotificationPopUp = false;

  readonly activeDrawing$ = this.drawingsApi.selectedDrawing$;
  readonly allActiveAndInactiveDrawings$ = this.drawingsApi.allActiveAndInactiveDrawings$;

  readonly realignDrawingOverlay = this.drawingCompareFacade.realignDrawingOverlay;
  readonly showDrawingCompareSidePanel = this.drawingCompareApi.drawingComparePanelVisible;
  readonly showNewVersionToast = this.drawingCompareFacade.showNewVersionToast;

  constructor(
    private drawingCompareFacade: DrawingCompareFacade,
    private drawingsApi: DrawingsApi,
    private estimatesApi: EstimatesApi,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private translocoService: TranslocoService,
    private drawingCompareApi: DrawingCompareApi
  ) {
    this.estimatesApi.selectedEstimateId$.pipe(takeUntilDestroyed()).subscribe((estimateId) => {
      this.drawingsApi.getDrawingOverlays(estimateId);
    });

    this.activeDrawing$.pipe(takeUntilDestroyed()).subscribe((activeDrawing) => {
      this.activeDrawing = activeDrawing;

      this.drawingCompareFacade.toggleNewVersionOverlay(false);
      this.drawingCompareFacade.toggleNewVersionToast(this.activeDrawing?.status == StatusType.NewVersion);
    });

    this.allActiveAndInactiveDrawings$.pipe(takeUntilDestroyed()).subscribe((allActiveAndInactiveDrawings) => {
      this.allActiveAndInactiveDrawings = allActiveAndInactiveDrawings;
    });

    this.estimatesApi.selectedEstimateId$.pipe(takeUntilDestroyed()).subscribe((selectedEstimateId) => {
      this.selectedEstimateId = selectedEstimateId;
    });

    effect(() => {
      const drawingCompareCanvasPanelId = 'drawingCompare';

      const showDrawingCompareSidePanel = this.showDrawingCompareSidePanel();
      if (showDrawingCompareSidePanel && this.rightCanvasPanelTemplate) {
        this.sharedGraphicalTakeoffApi.setRightCanvasPanel({
          id: drawingCompareCanvasPanelId,
          title: this.translocoService.translate('sharedDrawingCompareFeature.compareDrawingsSidePanel.title'),
          templateRef: this.rightCanvasPanelTemplate,
          onClose: () => {
            if (this.showDrawingCompareSidePanel()) {
              this.drawingCompareApi.hideDrawingCompareSidePanel();
            }
          },
        });
      } else {
        this.sharedGraphicalTakeoffApi.closeRightCanvasPanel(drawingCompareCanvasPanelId);
      }
    });
  }

  cancelDrawingCompareDialog() {
    this.isDrawingCompareListDialogVisible = false;
    this.revisedDrawingForCompare = undefined;
    this.drawingCompareFacade.setDrawingCompareMode(false);
  }

  closeContext() {
    this.drawingCompareFacade.toggleNewVersionToast(false);
  }

  compareDrawings() {
    if (this.activeDrawing?.scaleId !== this.revisedDrawingForCompare?.scaleId) {
      this.showScaleChangeNotificationPopUp = true;
      return;
    }

    this.startDrawingCompare();
  }

  onCompareDrawingClicked() {
    this.showDrawingCompareDrawingListDialog();
  }

  onDrawingComparePanelCancelled(): void {
    this.drawingCompareFacade.setDrawingCompareMode(false);
  }

  onDrawingSelectedToCompare(e: Drawing) {
    if (e.id) {
      this.revisedDrawingForCompare = e;
    }
  }

  onNewVersionOverlayCompare() {
    this.drawingCompareFacade.toggleNewVersionToast(false);
    this.drawingCompareFacade.setDrawingCompareMode(true);
    this.drawingCompareFacade.toggleNewVersionOverlay(true);
  }

  onScaleChangeNotificationOk(): void {
    this.showScaleChangeNotificationPopUp = false;
    this.startDrawingCompare();
  }

  onScaleChangeNotificationCancelled(): void {
    this.showScaleChangeNotificationPopUp = false;
  }

  realignDrawings() {
    const initialDrawing = this.allActiveAndInactiveDrawings.find(
      (drawing) => drawing.id === this.realignDrawingOverlay().initialDrawingId
    );
    const revisedDrawing = this.allActiveAndInactiveDrawings.find(
      (drawing) => drawing.id === this.realignDrawingOverlay().revisedDrawingId
    );

    if (initialDrawing && revisedDrawing) {
      const drawingCompareConfig: DrawingCompareConfig = {
        originalDrawing: initialDrawing,
        revisedDrawing: revisedDrawing,
        realignMode: true,
      };
      this.drawingCompareFacade.drawingCompareActivated(drawingCompareConfig);
      this.activateDrawingCompareMode.emit();
    }
  }

  showDrawingCompareDrawingListDialog() {
    this.drawingsApi.getDrawingsWithAnnotations(this.selectedEstimateId);

    this.drawingsApi.isLoadDrawingsWithAnnotationsSuccess$
      .pipe(
        filter((isSuccess) => isSuccess),
        take(1)
      )
      .subscribe(() => {
        this.drawingCompareFacade.toggleNewVersionOverlay(false);
        this.isDrawingCompareListDialogVisible = true;
      });
  }

  startDrawingCompare(): void {
    if (this.activeDrawing && this.revisedDrawingForCompare) {
      const drawingCompareConfig: DrawingCompareConfig = {
        originalDrawing: this.activeDrawing,
        revisedDrawing: this.revisedDrawingForCompare,
        realignMode: false,
      };
      this.drawingCompareFacade.drawingCompareActivated(drawingCompareConfig);
      this.activateDrawingCompareMode.emit();
    }
  }
}
