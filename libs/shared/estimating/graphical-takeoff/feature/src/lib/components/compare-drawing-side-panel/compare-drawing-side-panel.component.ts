import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { Drawing, DrawingOverlay, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { Observable, Subject, combineLatest } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { SavedOverlaysComponent } from '../saved-overlays/saved-overlays.component';
import { OverlaySettingsComponent } from '../overlay-settings/overlay-settings.component';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-drawing-compare-side-panel',
  templateUrl: './compare-drawing-side-panel.component.html',
  styleUrls: ['./compare-drawing-side-panel.component.scss'],
})
export class DrawingCompareSidePanelComponent implements OnDestroy, OnInit {
  @ViewChild('savedOverlays') savedOverlaysComponent: SavedOverlaysComponent;
  @ViewChild('overlaySettings') overlaySettingsComponent: OverlaySettingsComponent;
  
  @Input() isOpen: boolean;

  @Output() drawingComparePanelCancelled = new EventEmitter();
  @Output() compareDrawingClicked = new EventEmitter();
  @Output() showOverlayClicked = new EventEmitter<{ show: boolean; overlayId: string }>();
  @Output() currentOverlayChange = new EventEmitter<DrawingOverlay>();

  private readonly unsubscribe = new Subject();

  currentOverlay: DrawingOverlay = null;
  overlaysForDrawing$: Observable<DrawingOverlay[]>;
  allOverlaysForEstimate$: Observable<DrawingOverlay[]>;
  overlaysForDrawing: DrawingOverlay[];
  activeDrawing: Drawing;
  selectedItem: DrawingOverlay = null;
  allDrawings: Drawing[];
  activeDrawingName: string;
  overlayDrawingName: string;


  isExportOverlayPopupOpen = false;

  constructor(
    private stateService: StateService, 
    private canvasManager: CanvasManager,
    private translocoService: TranslocoService,
  ) {
    stateService.selectedEstimateId$.pipe(takeUntil(this.unsubscribe)).subscribe((estimateId) => {
      this.stateService.getDrawingOverlays(estimateId);
    });

    stateService.allDrawings$.pipe(takeUntil(this.unsubscribe))
      .subscribe(allDrawings => this.allDrawings = allDrawings);

    this.allOverlaysForEstimate$ = stateService.drawingOverlays$.pipe(takeUntil(this.unsubscribe));

    
  }
  ngOnInit(): void {
    this.overlaysForDrawing$ = combineLatest([this.stateService.drawingOverlays$, this.stateService.selectedDrawing$]).pipe(
      takeUntil(this.unsubscribe),
      map(([savedOverlays, selectedDrawing]) => {
        let drawingId: string;
        
        console.log("selectedDrawing: " + selectedDrawing?.id);
        console.log("savedOverlays: " + savedOverlays.map(sol => sol.name).join(","));
        if (selectedDrawing) {
          drawingId = selectedDrawing.id;
          this.activeDrawing = selectedDrawing;
        } else if (this.currentOverlay) {
          drawingId = this.currentOverlay.initialDrawingId;
        }

        if ( ! this.currentOverlay)
          this.savedOverlaysComponent?.deselectAll();

        this.overlaysForDrawing = savedOverlays.filter(
          (overlay) =>
            overlay?.initialDrawingId === drawingId || overlay?.revisedDrawingId === drawingId
        );

        console.log("overlaysForDrawing: " + this.overlaysForDrawing.map(sol => sol.name).join(","));
        return this.overlaysForDrawing;
      })
    );
  }

  onPanelClosed() {
    this.drawingComparePanelCancelled.emit();
  }

  onCompareDrawingsButtonClicked() {
    this.compareDrawingClicked.emit();
  }

  onSelectedItemChanged(item){
    this.selectedItem = item;
  }

  onDeleteClicked() {
    if (this.currentOverlay?.id === this.selectedItem?.id) {
      this.currentOverlay = null;
      this.setCurrentOverlay(null);
    }
    this.stateService.deleteDrawingOverlay(this.selectedItem?.id);
  }

  onShowOverlayClicked(e) {
    const overlay = e.show === true ? this.overlaysForDrawing.find((x) => x.id === e.overlayId) : null;
    this.setCurrentOverlay(overlay ? overlay : null);
  }

  setCurrentOverlay(drawingOverlay: DrawingOverlay) {
    if (!drawingOverlay) {
      this.canvasManager.removeOverlayImage();
    } else {
      this.setOverlayImageOnCanvas(drawingOverlay);
      this.overlaySettingsComponent?.resetSettings();
    }
    this.currentOverlay = drawingOverlay;
    this.currentOverlayChange.emit(drawingOverlay);
  }

  onExportOverlayClicked() {
    this.isExportOverlayPopupOpen = true;
  }

  onCloseExportOverlayClicked() {
    this.isExportOverlayPopupOpen = false;
  }

  onChangedOverlaySettings(event: { isOverlayImage: boolean; color?: string, transparency?: number }) {
    if (this.currentOverlay && event) {
      const newOverlay = { } as DrawingOverlay;

      this.currentOverlay = this.currentOverlay as DrawingOverlay;
      Object.assign(newOverlay, this.currentOverlay);
      const index = this.overlaysForDrawing.indexOf(this.currentOverlay);
      if (index >= 0) {
        this.overlaysForDrawing = this.overlaysForDrawing.splice(index, 1);
        this.overlaysForDrawing.push(newOverlay);
        this.currentOverlay = newOverlay;
      }

      if (event.isOverlayImage) {
        if (event.color != undefined)
          this.currentOverlay.revisedDrawingColor = event.color;
        if (event.transparency != undefined)
          this.currentOverlay.revisedDrawingTransparency = event.transparency;
      } else {
        if (event.color != undefined)
          this.currentOverlay.initialDrawingColor = event.color;
        if (event.transparency != undefined)
          this.currentOverlay.revisedDrawingTransparency = event.transparency;
      }

      this.stateService.updateDrawingOverlay(this.currentOverlay);      
      //this.currentOverlayChange.emit(this.currentOverlay);
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  private setOverlayImageOnCanvas(drawingOverlay: DrawingOverlay) {
    let overlayDrawingPath: string;
    let overlayMatrix: TransformMatrix;
    let invertOverlayMatrix = false;
    this.activeDrawingName = this.activeDrawing.name;

    if (drawingOverlay.revisedDrawingId === this.activeDrawing.id) {
      // revised is active => overlay is the initial
      overlayDrawingPath = drawingOverlay.initialDrawingPath;
      this.overlayDrawingName = this.getDrawingName(drawingOverlay.initialDrawingId);
      if (this.activeDrawing.transformMatrix) {
        overlayMatrix = drawingOverlay.initialDrawingMatrix;
      } else {
        // the active image will not have the matrix if the overlay
        // was created without copying annotations
        invertOverlayMatrix = true;
        overlayMatrix = drawingOverlay.revisedDrawingMatrix;
      }
    } else {
      // original is active => overlay is the revised
      overlayDrawingPath = drawingOverlay.revisedDrawingPath;
      overlayMatrix = drawingOverlay.revisedDrawingMatrix;
      this.overlayDrawingName = this.getDrawingName(drawingOverlay.revisedDrawingId);
    }

    let overlayOpacity: number;
    let activeOpacity: number;
    if (typeof drawingOverlay.revisedDrawingTransparency === 'number')
      overlayOpacity = this.transparencyToOpacity(drawingOverlay.revisedDrawingTransparency);
    if (typeof drawingOverlay.initialDrawingTransparency === 'number')
      activeOpacity = this.transparencyToOpacity(drawingOverlay.initialDrawingTransparency);

    this.canvasManager
      .setOverlayImage({
        overlayDrawingPath,
        overlayMatrix,
        invertOverlayMatrix,
        overlayColor: drawingOverlay.revisedDrawingColor,
        activeColor: drawingOverlay.initialDrawingColor,
        overlayOpacity: overlayOpacity,
        activeOpacity: activeOpacity,
      })
      .catch(() => {
        console.error('Setting overlay image on canvas failed.');
      });
  }

  private transparencyToOpacity(transparency: number): number {
    return transparency && transparency <= 100 && transparency >= 0 ? (100 - transparency) / 100 : 1;
  }

  private getDrawingName(drawingId): string {
    const drawing = this.allDrawings.find(drawing => drawing.id === drawingId);

    if (drawing){
      return drawing.name;
    }
    else{
      return this.translocoService.translate('sharedAnnotations.drawingCompare.deletedDrawing');
    }
  }
}
