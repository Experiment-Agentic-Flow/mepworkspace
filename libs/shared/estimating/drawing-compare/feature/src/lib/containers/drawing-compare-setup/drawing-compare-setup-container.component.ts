import { Component, EventEmitter, Output } from '@angular/core';
import { Drawing, StatusType } from '@hcworkspace/shared/estimating/drawings/model';
import { DrawingCompareFacade } from '@hcworkspace/shared/estimating/drawing-compare/data-access';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { FeatureSnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { filter, take } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoService } from '@ngneat/transloco';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Component({
  selector: 'mep-drawing-compare-setup-container',
  templateUrl: './drawing-compare-setup-container.component.html',
  styleUrls: ['./drawing-compare-setup-container.component.scss'],
  standalone: false
})
export class DrawingCompareSetupContainerComponent {
  @Output() activateDrawingCompareMode = new EventEmitter<any>();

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
  readonly showDrawingCompareSidePanel = this.drawingCompareFacade.drawingCompareMode;
  readonly showNewVersionToast = this.drawingCompareFacade.showNewVersionToast;

  constructor(
    private drawingCompareFacade: DrawingCompareFacade,
    private drawingsApi: DrawingsApi,
    private translocoService: TranslocoService,
    private estimatesApi: EstimatesApi
  ) {
    this.activeDrawing$.pipe(takeUntilDestroyed())
    .subscribe((activeDrawing) => {
      this.activeDrawing = activeDrawing;

      this.drawingCompareFacade.toggleNewVersionOverlay(false);
      this.drawingCompareFacade.toggleNewVersionToast(this.activeDrawing?.status == StatusType.NewVersion);
    });

    this.allActiveAndInactiveDrawings$.pipe(takeUntilDestroyed())
    .subscribe((allActiveAndInactiveDrawings) => {
      this.allActiveAndInactiveDrawings = allActiveAndInactiveDrawings;
    });

    this.estimatesApi.selectedEstimateId$.pipe(takeUntilDestroyed())
    .subscribe((selectedEstimateId) => {
      this.selectedEstimateId = selectedEstimateId;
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
    const initialDrawing = this.allActiveAndInactiveDrawings.find((drawing) => drawing.id === this.realignDrawingOverlay().initialDrawingId);
    const revisedDrawing = this.allActiveAndInactiveDrawings.find((drawing) => drawing.id === this.realignDrawingOverlay().revisedDrawingId);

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
