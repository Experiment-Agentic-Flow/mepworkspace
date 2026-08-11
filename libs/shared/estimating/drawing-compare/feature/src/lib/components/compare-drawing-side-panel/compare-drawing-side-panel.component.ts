import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing, DrawingOverlay, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { DrawingCompareManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { Observable, Subject, combineLatest } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { OverlaySettingsComponent } from '../overlay-settings/overlay-settings.component';
import { SavedOverlaysComponent } from '../saved-overlays/saved-overlays.component';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { DrawingCompareFacade } from '@hcworkspace/shared/estimating/drawing-compare/data-access';

@Component({
  selector: 'mep-drawing-compare-side-panel',
  templateUrl: './compare-drawing-side-panel.component.html',
  styleUrls: ['./compare-drawing-side-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DrawingCompareSidePanelComponent implements OnDestroy, OnInit {
  @ViewChild('savedOverlays') savedOverlaysComponent: SavedOverlaysComponent;
  @ViewChild('overlaySettings') overlaySettingsComponent: OverlaySettingsComponent;

  @Input() isOpen: boolean;

  @Output() compareDrawingClicked = new EventEmitter();
  @Output() realignClicked = new EventEmitter<DrawingOverlay>();
  @Output() showOverlayClicked = new EventEmitter<{ show: boolean; overlayId: string }>();
  @Output() currentOverlayChange = new EventEmitter<DrawingOverlay>();

  private readonly unsubscribe = new Subject<void>();

  currentOverlay: DrawingOverlay = null;
  overlaysForDrawing$: Observable<DrawingOverlay[]>;
  allOverlaysForEstimate$: Observable<DrawingOverlay[]>;
  overlaysForDrawing: DrawingOverlay[];
  activeDrawing: Drawing;
  selectedItem: DrawingOverlay = null;
  allDrawings: Drawing[];
  activeDrawingName: string;
  overlayDrawingName: string;
  activeDrawingColor: string;
  overlayDrawingColor: string;
  activeDrawingTransparency: number;
  overlayDrawingTransparency: number;
  isExportOverlayPopupOpen = false;
  userCompanySettings = this.sharedUserCompanySettingsApi.userCompanySettings;

  constructor(
    private drawingCompareManager: DrawingCompareManager,
    private drawingsApi: DrawingsApi,
    private translocoService: TranslocoService,
    private sharedUserCompanySettingsApi: SharedUserCompanySettingsApi,
    private userSettingsApi: UserSettingsApi,
    private drawingCompareFacade: DrawingCompareFacade
  ) {
    this.drawingsApi.allActiveAndInactiveDrawings$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((allDrawings) => (this.allDrawings = allDrawings));

    this.allOverlaysForEstimate$ = this.drawingsApi.drawingOverlays$.pipe(takeUntil(this.unsubscribe));

    this.currentOverlay = this.drawingCompareFacade.activeOverlay();
  }

  ngOnInit(): void {
    this.overlaysForDrawing$ = combineLatest([
      this.drawingsApi.drawingOverlays$,
      this.drawingsApi.selectedDrawing$,
    ]).pipe(
      takeUntil(this.unsubscribe),
      map(([savedOverlays, selectedDrawing]) => {
        const drawingChanged = this.activeDrawing != null && this.activeDrawing !== selectedDrawing;
        this.activeDrawing = selectedDrawing;

        this.overlaysForDrawing = savedOverlays
          .filter(
            (overlay) =>
              selectedDrawing?.id &&
              (overlay?.initialDrawingId === selectedDrawing.id || overlay?.revisedDrawingId === selectedDrawing.id)
          )
          .sort((a, b) => a.name.localeCompare(b.name));

        // if we have no overlays or if the active drawing changed, reset
        if (this.overlaysForDrawing.length === 0 || drawingChanged) {
          this.setCurrentOverlay(null);
        }

        if (!this.currentOverlay) {
          this.savedOverlaysComponent?.deselectAll();
        }

        return this.overlaysForDrawing;
      })
    );
  }

  onCompareDrawingsButtonClicked() {
    this.compareDrawingClicked.emit();
  }

  onSelectedItemChanged(item: DrawingOverlay) {
    this.selectedItem = item;
  }

  onDeleteClicked() {
    if (this.currentOverlay?.id === this.selectedItem?.id) {
      this.currentOverlay = null;
      this.setCurrentOverlay(null);
    }
    this.drawingsApi.deleteDrawingOverlay(this.selectedItem?.id);
  }

  onShowOverlayClicked(e) {
    const overlay = e.show === true ? this.overlaysForDrawing.find((x) => x.id === e.overlayId) : null;
    this.setCurrentOverlay(overlay ? overlay : null);
  }

  setCurrentOverlay(drawingOverlay: DrawingOverlay) {
    this.drawingCompareFacade.setActiveOverlay(drawingOverlay);
    if (!drawingOverlay) {
      this.drawingCompareManager.removeOverlayImage();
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

  onChangedOverlaySettings(event: { isOverlayImage: boolean; color?: string; transparency?: number }) {
    if (this.currentOverlay && event) {
      this.currentOverlay = this.cloneAndReplaceOverlay(this.overlaysForDrawing, this.currentOverlay);

      if (this.activeDrawing.id === this.currentOverlay.initialDrawingId) {
        if (!event.isOverlayImage) {
          this.updateOverlayProperties(
            'initialDrawingColor',
            'initialDrawingTransparency',
            event.color,
            event.transparency
          );
        } else {
          this.updateOverlayProperties(
            'revisedDrawingColor',
            'revisedDrawingTransparency',
            event.color,
            event.transparency
          );
        }
      } else {
        if (!event.isOverlayImage) {
          this.updateOverlayProperties(
            'revisedDrawingColor',
            'revisedDrawingTransparency',
            event.color,
            event.transparency
          );
        } else {
          this.updateOverlayProperties(
            'initialDrawingColor',
            'initialDrawingTransparency',
            event.color,
            event.transparency
          );
        }
      }
      this.drawingsApi.updateDrawingOverlay(this.currentOverlay);
      this.userSettingsApi.updateUserSettings('overlaySettings', {
        revisedDrawingColor: this.currentOverlay.revisedDrawingColor,
        initialDrawingColor: this.currentOverlay.initialDrawingColor,
      });
    }
  }

  private updateOverlayProperties(
    drawingColor: string,
    drawingTransparency: string,
    color?: string,
    transparency?: number
  ) {
    if (color !== undefined) {
      this.currentOverlay[drawingColor] = color;
    }
    if (transparency !== undefined) {
      this.currentOverlay[drawingTransparency] = transparency;
    }
  }

  cloneAndReplaceOverlay(overlayList: DrawingOverlay[], overlayInList: DrawingOverlay): DrawingOverlay {
    // for some reason, we are having trouble updating "this.currentOverlay" properties, javascript is
    // throwing an exception about not allowing new fields to be added to the object, even though
    // "this.currentOverlay" is a plain javascript object (not even a class object).  So we are cloning
    // the object and replacing it in the "this.overlaysForDrawing" array.  This allows the assignments like
    // "this.currentOverlay.initialDrawingColor = event.color" to proceed.
    let newOverlay = overlayInList;
    const index = overlayList.indexOf(overlayInList);
    if (index >= 0) {
      newOverlay = {} as DrawingOverlay;
      Object.assign(newOverlay, overlayInList);

      overlayList[index] = newOverlay;
    }

    return newOverlay;
  }

  onRealignDrawingsClicked() {
    this.realignClicked.emit();
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  private setOverlayImageOnCanvas(drawingOverlay: DrawingOverlay) {
    let overlayDrawingPath: string;
    let overlayMatrix: TransformMatrix;
    let invertOverlayMatrix = false;
    this.activeDrawingName = this.getDrawingName(this.activeDrawing.id);

    this.activeDrawingTransparency = drawingOverlay.initialDrawingTransparency;

    if (drawingOverlay.revisedDrawingId === this.activeDrawing.id) {
      // revised is active => overlay is the initial
      overlayDrawingPath = drawingOverlay.initialDrawingPath;
      this.overlayDrawingTransparency = drawingOverlay.initialDrawingTransparency;
      this.activeDrawingTransparency = drawingOverlay.revisedDrawingTransparency;
      this.overlayDrawingColor = this.userCompanySettings().overlaySettings.initialDrawingColor;
      this.activeDrawingColor = this.userCompanySettings().overlaySettings.revisedDrawingColor;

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
      this.overlayDrawingColor = this.userCompanySettings().overlaySettings.revisedDrawingColor;
      this.overlayDrawingTransparency = drawingOverlay.revisedDrawingTransparency;
      this.activeDrawingColor = this.userCompanySettings().overlaySettings.initialDrawingColor;
      this.activeDrawingTransparency = drawingOverlay.initialDrawingTransparency;
      overlayMatrix = drawingOverlay.revisedDrawingMatrix;
      this.overlayDrawingName = this.getDrawingName(drawingOverlay.revisedDrawingId);
    }

    let overlayOpacity: number;
    let activeOpacity: number;
    if (typeof this.overlayDrawingTransparency === 'number')
      overlayOpacity = this.transparencyToOpacity(this.overlayDrawingTransparency);
    if (typeof this.activeDrawingTransparency === 'number')
      activeOpacity = this.transparencyToOpacity(this.activeDrawingTransparency);

    this.drawingCompareManager
      .setOverlayImage({
        overlayDrawingPath,
        overlayMatrix,
        invertOverlayMatrix,
        overlayColor: this.overlayDrawingColor,
        activeColor: this.activeDrawingColor,
        overlayOpacity: overlayOpacity,
        activeOpacity: activeOpacity,
        overlayRotation: drawingOverlay.initialDrawingRotation,
      })
      .catch(() => {
        console.error('Setting overlay image on canvas failed.');
      });
  }

  private transparencyToOpacity(transparency: number): number {
    return transparency && transparency <= 100 && transparency >= 0 ? (100 - transparency) / 100 : 1;
  }

  private getDrawingName(drawingId): string {
    const drawing = this.allDrawings.find((drawing) => drawing.id === drawingId);

    if (drawing) {
      return drawing.numberText && drawing.name ? `${drawing.numberText} - ${drawing.name}` : drawing.name || '';
    } else {
      return this.translocoService.translate('sharedDrawingCompareFeature.setup.deletedDrawing');
    }
  }
}
