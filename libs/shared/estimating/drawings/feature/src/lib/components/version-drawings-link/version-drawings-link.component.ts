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
    
    this.selectedLinkedDrawings.push({
      currentDrawing: currentDrawing,
      newDrawing: newDrawing,
      drawingNamesTooltip: currentDrawing.name + '  ' + arrowRight + '  ' + newDrawing.name,
      showUnlinkButton: false,
      isAutoLinked,
    });

    this.availableCurrentDrawings = this.getAvailableCurrentDrawings();
    this.availableNewDrawings.splice(
      this.availableNewDrawings.findIndex((item) => item.id === newDrawing.id),
      1
    );
    this.selectedCurrentDrawing = this.getNextDrawingByDisplayOrder(currentDrawing, this.availableCurrentDrawings); // keep selection so user can move through drawings
    this.drawingsSelectedQuantity = this.selectedLinkedDrawings.length.toString();
    newDrawing.showLinkButton = false;
  }
  
  private getNextDrawingByDisplayOrder(currentDrawing: Drawing, drawings: Drawing[]): Drawing {
    if (!drawings.length) {
      return null;
    }

    let nextDrawing: Drawing = null;
    let firstDrawing: Drawing = drawings[0];

    for (const drawing of drawings) {
      if (this.compareDrawingsByDisplayOrder(drawing, firstDrawing) < 0) {
        firstDrawing = drawing;
      }

      if (this.compareDrawingsByDisplayOrder(drawing, currentDrawing) > 0) {
        if (!nextDrawing || this.compareDrawingsByDisplayOrder(drawing, nextDrawing) < 0) {
          nextDrawing = drawing;
        }
      }
    }

    return nextDrawing ?? firstDrawing;
  }

  private getDisplayLabel(drawing: Drawing): string {
    const name = drawing?.name ?? '';

    return drawing?.numberText ? `${drawing.numberText} - ${name}` : name;
  }

  private compareDrawingsByDisplayOrder(left: Drawing, right: Drawing): number {
    const labelComparison = this.compareDisplayLabels(this.getDisplayLabel(left), this.getDisplayLabel(right));
    if (labelComparison !== 0) {
      return labelComparison;
    }

    return this.allCurrentDrawings.indexOf(left) - this.allCurrentDrawings.indexOf(right);
  }

  private compareDisplayLabels(left: string, right: string): number {
    if (!left && right) return -1;
    if (!left && !right) return 0;
    if (left && !right) return 1;

    return left.localeCompare(right, undefined, { numeric: true, sensitivity: 'base' });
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
