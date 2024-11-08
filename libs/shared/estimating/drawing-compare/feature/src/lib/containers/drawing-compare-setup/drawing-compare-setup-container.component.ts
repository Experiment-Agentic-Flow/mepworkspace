import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { FeatureSnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { filter, take } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToolsProvider } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-drawing-compare-setup-container',
  templateUrl: './drawing-compare-setup-container.component.html',
  styleUrls: ['./drawing-compare-setup-container.component.scss'],
})
export class DrawingCompareSetupContainerComponent {
  @Input() activeDrawing: Drawing;

  @Output() activateDrawingCompareMode: EventEmitter<DrawingCompareConfig> = new EventEmitter<any>();
  @Output() processCommand: EventEmitter<CanvasCommand> = new EventEmitter<any>();
  @Output() toolSelected = new EventEmitter<any>();

  allActiveAndInactiveDrawings: Drawing[];
  isDrawingCompareListDialogVisible = false;

  newVersionToast: boolean;
  newVersionConfig = {
    id: 'drawingNewVersion',
    type: 'snack-feature',
    okBtnText: this.translocoService.translate('sharedDrawingCompareFeature.drawingNewVersion.compareButton'),
  } as FeatureSnackbarConfig;

  revisedDrawingForCompare: Drawing;
  selectedEstimateId: string = null;
  showDrawingCompareSidePanel = false;
  showScaleChangeNotificationPopUp = false;

  constructor(
    private canvasManager: CanvasManager,
    private drawingCompareApi: DrawingCompareApi,
    private drawingsApi: DrawingsApi,
    private toolsProvider: ToolsProvider,
    private translocoService: TranslocoService
  ) {
    this.drawingsApi.allActiveAndInactiveDrawings$.pipe(takeUntilDestroyed())
    .subscribe((allActiveAndInactiveDrawings) => {
      this.allActiveAndInactiveDrawings = allActiveAndInactiveDrawings;
    });

    this.drawingCompareApi.showDrawingCompareSidePanel$.pipe(takeUntilDestroyed())
    .subscribe((toggleState) => {
      this.showDrawingCompareSidePanel = toggleState;
    });

    this.drawingCompareApi.showNewVersionToast$.pipe(takeUntilDestroyed())
    .subscribe((toast) => {
      this.newVersionToast = toast;
    });
  }

  cancelDrawingCompareDialog() {
    this.isDrawingCompareListDialogVisible = false;
    this.revisedDrawingForCompare = undefined;
    this.canvasManager.setDrawingCompareMode(false);
  }

  closeContext() {
    this.drawingCompareApi.toggleNewVersionToast(false);
  }

  compareDrawings() {
    if (this.activeDrawing?.scaleId !== this.revisedDrawingForCompare?.scaleId) {
      this.showScaleChangeNotificationPopUp = true;
      return;
    }

    this.startDrawingCompare();
  }

  realignDrawings(overlay: DrawingOverlay) {
    const initialDrawing = this.allActiveAndInactiveDrawings.find((drawing) => drawing.id === overlay.initialDrawingId);
    const revisedDrawing = this.allActiveAndInactiveDrawings.find((drawing) => drawing.id === overlay.revisedDrawingId);

    if (initialDrawing && revisedDrawing) {
      const drawingCompareConfig: DrawingCompareConfig = {
        originalDrawing: initialDrawing,
        revisedDrawing: revisedDrawing,
        realignMode: true,
      };
      this.activateDrawingCompareMode.emit(drawingCompareConfig);
    }
  }

  startDrawingCompare(): void {
    if (this.activeDrawing && this.revisedDrawingForCompare) {
      const drawingCompareConfig: DrawingCompareConfig = {
        originalDrawing: this.activeDrawing,
        revisedDrawing: this.revisedDrawingForCompare,
        realignMode: false,
      };
      this.activateDrawingCompareMode.emit(drawingCompareConfig);
    }
  }

  onCompareDrawingClicked() {
    this.showDrawingCompareDrawingListDialog();
  }

  onDrawingComparePanelCancelled(toolbarClicked: boolean = false): void {
    this.drawingCompareApi.toggleDrawingCompareSidePanel(false);
    if (!toolbarClicked) {
      // ToolsProvider to keep the drawing compare tool selection in sync
      const command = { ...this.toolsProvider.drawingCompare };
      command.commandArgs = false;
      this.processCommand.emit(command);
    }
  }

  onDrawingSelectedToCompare(e: Drawing) {
    if (e.id) {
      this.revisedDrawingForCompare = e;
    }
  }

  onNewVersionOverlayCompare() {
    // ToolsProvider to keep the drawing compare tool selection in sync
    const command = { ...this.toolsProvider.drawingCompare };
    this.toolSelected.emit(command);
    this.drawingCompareApi.toggleNewVersionOverlay(true);
  }

  onScaleChangeNotificationOk(): void {
    this.showScaleChangeNotificationPopUp = false;
    this.startDrawingCompare();
  }

  onScaleChangeNotificationCancelled(): void {
    this.showScaleChangeNotificationPopUp = false;
  }

  private showDrawingCompareDrawingListDialog() {
    this.drawingsApi.getDrawingsWithAnnotations(this.selectedEstimateId);

    this.drawingsApi.isLoadDrawingsWithAnnotationsSuccess$
      .pipe(
        filter((isSuccess) => isSuccess),
        take(1)
      )
      .subscribe(() => {
        this.drawingCompareApi.toggleDrawingCompareSidePanel(false);
        this.drawingCompareApi.toggleNewVersionOverlay(false);
        this.isDrawingCompareListDialogVisible = true;
      });
  }
}
