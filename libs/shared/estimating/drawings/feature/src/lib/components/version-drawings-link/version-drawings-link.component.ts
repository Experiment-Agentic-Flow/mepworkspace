import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { DrawingsFacade, VersionDrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, LinkedDrawingItem, VersionDrawingRequest } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoDirective } from '@jsverse/transloco';
import { Guid } from 'guid-typescript';
import { Subject, takeUntil } from 'rxjs';
import { ExtendedDrawing } from '../../models/extended-drawing';
import { NewVersionDrawingsGridComponent } from '../new-version-drawings/new-version-drawings-grid.component';
import { VersionDrawingsLinkedGridComponent } from '../version-drawings-linked-grid/version-drawings-linked-grid.component';
import { VersionDrawingsSelectionGridComponent } from '../version-drawings-selection-grid/version-drawings-selection-grid.component';

@Component({
  selector: 'mep-version-drawings-link',
  imports: [
    TranslocoDirective,
    VersionDrawingsSelectionGridComponent,
    NewVersionDrawingsGridComponent,
    VersionDrawingsLinkedGridComponent,
  ],
  templateUrl: './version-drawings-link.component.html',
  styleUrls: ['./version-drawings-link.component.scss'],
})
export class VersionDrawingsLinkComponent implements OnInit, OnDestroy {
  @Output() close = new EventEmitter();
  @Input() selectedDrawings: Drawing[];
  @Output() copyingAnnotations = new EventEmitter<number>();
  unsubscribe$ = new Subject<void>();

  selectedCurrentDrawing: Drawing;
  drawingsSelectedQuantity: string;
  drawingsSelectedOfQuantity: string;
  selectedLinkedDrawings: LinkedDrawingItem[] = [];
  availableNewDrawings: ExtendedDrawing[];
  allCurrentDrawings: Drawing[];
  availableCurrentDrawings: Drawing[];
  estimateId = null;
  constructor(
    private drawingsFacade: DrawingsFacade,
    private versionDrawingsFacade: VersionDrawingsFacade,
    private estimatesApi: EstimatesApi
  ) {
    this.estimatesApi.selectedEstimateId$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedEstimateId: string) => {
      this.estimateId = selectedEstimateId;
    });
  }

  ngOnInit(): void {
    this.allCurrentDrawings = this.selectedDrawings ? [...this.selectedDrawings] : [];

    this.availableCurrentDrawings = [...this.allCurrentDrawings];
    this.drawingsSelectedQuantity = '0';
    this.drawingsSelectedOfQuantity = this.allCurrentDrawings?.length.toString();
    this.drawingsFacade.currentActiveDrawings$.pipe(takeUntil(this.unsubscribe$)).subscribe((currentActiveDrawings) => {
      const updatedDrawingsList: ExtendedDrawing[] = currentActiveDrawings
        .filter((activeDrawing) => {
          return (
            activeDrawing.isDigitalDrawing &&
            !activeDrawing.hasAnnotations &&
            !this.allCurrentDrawings.some((selectedDrawing) => selectedDrawing.id === activeDrawing.id) &&
            !(activeDrawing.versionNumber > 1)
          );
        })
        .map((drawing) => {
          return { ...drawing, showLinkButton: false };
        });

      this.availableNewDrawings = [...updatedDrawingsList];
      this.autoLinkDrawings();
    });
  }

  autoLinkDrawings() {
    const mostRecentByNumberText = new Map<string, ExtendedDrawing>();
    this.availableNewDrawings.forEach((newDrawing) => {
      const key = newDrawing.numberText?.trim();
      if (!key) return;
      const existing = mostRecentByNumberText.get(key);
      if (!existing || new Date(newDrawing.createdDate) > new Date(existing.createdDate)) {
        mostRecentByNumberText.set(key, newDrawing);
      }
    });

    this.allCurrentDrawings.forEach((currentDrawing) => {
      const key = currentDrawing.numberText?.trim();
      if (!key) return;

      const candidate = mostRecentByNumberText.get(key);
      if (candidate && new Date(candidate.createdDate) > new Date(currentDrawing.createdDate)) {
        this.addLinkedDrawingItem(currentDrawing, candidate, true);
        mostRecentByNumberText.delete(key);
      }
    });
  }

  cancelClicked() {
    this.close.emit();
  }

  onCurrentDrawingSelected(e: Drawing) {
    this.selectedCurrentDrawing = e;
  }

  onNewDrawingLinkClicked(e: ExtendedDrawing) {
    if (this.selectedCurrentDrawing) {
      const selectedNewDrawing = e;
      this.addLinkedDrawingItem(this.selectedCurrentDrawing, selectedNewDrawing);
    }
  }

  // build the available list from the all list, removing linked drawings.  This will preserve order
  getAvailableCurrentDrawings(): Drawing[] {
    let availableCurrentDrawings = [];
    this.allCurrentDrawings.forEach((drawing) => {
      if (!this.selectedLinkedDrawings.some((ld) => ld.currentDrawing.id === drawing.id))
        availableCurrentDrawings.push(drawing);
    });

    return availableCurrentDrawings;
  }

  onUnlinkDrawingsClicked(e: LinkedDrawingItem) {
    this.selectedLinkedDrawings = this.selectedLinkedDrawings.filter(
      (ldi) => ldi.currentDrawing.id !== e.currentDrawing.id
    );
    this.availableCurrentDrawings = this.getAvailableCurrentDrawings();
    this.availableNewDrawings = [...this.availableNewDrawings, e.newDrawing as ExtendedDrawing];

    this.drawingsSelectedQuantity = this.selectedLinkedDrawings.length.toString();
  }

  addLinkedDrawingItem(currentDrawing: Drawing, newDrawing: ExtendedDrawing, isAutoLinked = false) {
    const arrowRight = '\u2B9E';
    const sortedCurrentDrawings = this.getSortedCurrentDrawings(this.availableCurrentDrawings);
    const indexCurrent = sortedCurrentDrawings.indexOf(currentDrawing);

    this.selectedLinkedDrawings.push({
      currentDrawing: currentDrawing,
      newDrawing: newDrawing,
      drawingNamesTooltip: currentDrawing.name + '  ' + arrowRight + '  ' + newDrawing.name,
      showUnlinkButton: false,
      isAutoLinked,
    });

    this.availableCurrentDrawings = this.getAvailableCurrentDrawings();
    const sortedAvailableCurrentDrawings = this.getSortedCurrentDrawings(this.availableCurrentDrawings);

    this.availableNewDrawings = this.availableNewDrawings.filter(item => item.id !== newDrawing.id);
    this.selectedCurrentDrawing = this.getDrawingByIndex(sortedAvailableCurrentDrawings, indexCurrent);
    this.drawingsSelectedQuantity = this.selectedLinkedDrawings.length.toString();
    newDrawing.showLinkButton = false;
  }

  private getSortedCurrentDrawings(drawings: Drawing[]): Drawing[] {
    return [...(drawings ?? [])].sort((left, right) => this.compareCurrentDrawings(left, right));
  }

  private compareCurrentDrawings(left: Drawing, right: Drawing): number {
    const leftValue = this.getCurrentDrawingSortValue(left);
    const rightValue = this.getCurrentDrawingSortValue(right);

    if (!leftValue && rightValue) return -1;
    if (!leftValue && !rightValue) return 0;
    if (leftValue && !rightValue) return 1;

    return leftValue.localeCompare(rightValue, undefined, { numeric: true, sensitivity: 'base' });
  }

  private getCurrentDrawingSortValue(drawing: Drawing): string {
    let name = drawing?.name;
    if (drawing?.numberText && name) {
      name = `${drawing.numberText} - ${name}`;
    }

    return name;
  }

  getDrawingByIndex(drawings: Drawing[], index: number): Drawing {
    let drawing: Drawing = null;
    if (drawings.length) {
      if (index < 0) {
        index = 0;
      }
      // if off the end, pick the last
      if (index >= drawings.length) {
        index = drawings.length - 1;
      }

      drawing = drawings[index];
    }

    return drawing;
  }

  copyAnnotationsToNewVersions() {
    if (this.selectedLinkedDrawings.length === 0) {
      return;
    }

    const versionDrawingRequests: VersionDrawingRequest[] = this.selectedLinkedDrawings.map((sld) => {
      return {
        correlationId: Guid.create().toString(),
        originalDrawingId: sld.currentDrawing.id,
        originalDrawingName: sld.currentDrawing.name,
        revisedDrawingId: sld.newDrawing.id,
        transformMatrix: null,
        estimateId: this.estimateId,
        status: null,
      };
    });

    this.versionDrawingsFacade.orchestrateCopyAnnotations(versionDrawingRequests);
    this.copyingAnnotations.emit(versionDrawingRequests.length);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
