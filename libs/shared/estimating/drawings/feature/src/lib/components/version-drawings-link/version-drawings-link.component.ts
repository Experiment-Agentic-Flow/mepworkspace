import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, Signal } from '@angular/core';
import { DrawingsFacade, VersionDrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, LinkedDrawingItem, VersionDrawingRequest } from '@hcworkspace/shared/estimating/drawings/model';
import { Subject, takeUntil } from 'rxjs';
import { ExtendedDrawing } from '../../models/extended-drawing';
import { Guid } from 'guid-typescript';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../drawings-flags';

@Component({
  selector: 'mep-version-drawings-link',
  templateUrl: './version-drawings-link.component.html',
  styleUrls: ['./version-drawings-link.component.scss'],
  standalone: false,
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
  readonly featureDrawingCompareServiceChange: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DrawingCompareServiceChange
  );

  constructor(
    private drawingsFacade: DrawingsFacade,
    private versionDrawingsFacade: VersionDrawingsFacade,
    private estimatesApi: EstimatesApi,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.estimatesApi.selectedEstimateId$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedEstimateId: string) => {
      this.estimateId = selectedEstimateId;
    });
  }

  ngOnInit(): void {
    this.allCurrentDrawings = this.selectedDrawings ? [...this.selectedDrawings] : [];

    this.sortDrawingsByFullName(this.allCurrentDrawings);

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

      this.sortDrawingsByFullName(updatedDrawingsList);

      this.availableNewDrawings = [...updatedDrawingsList];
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

    this.sortDrawingsByFullName(availableCurrentDrawings);

    return availableCurrentDrawings;
  }

  onUnlinkDrawingsClicked(e: LinkedDrawingItem) {
    this.selectedLinkedDrawings = this.selectedLinkedDrawings.filter(
      (ldi) => ldi.currentDrawing.id !== e.currentDrawing.id
    );
    this.availableCurrentDrawings = this.getAvailableCurrentDrawings();
    this.availableNewDrawings = [...this.availableNewDrawings, e.newDrawing as ExtendedDrawing];

    this.sortDrawingsByFullName(this.availableNewDrawings);

    this.drawingsSelectedQuantity = this.selectedLinkedDrawings.length.toString();
  }

  addLinkedDrawingItem(currentDrawing: Drawing, newDrawing: ExtendedDrawing) {
    const arrowRight = '\u2B9E';

    this.selectedLinkedDrawings.push({
      currentDrawing: currentDrawing,
      newDrawing: newDrawing,
      drawingNamesTooltip: currentDrawing.name + '  ' + arrowRight + '  ' + newDrawing.name,
      showUnlinkButton: false,
    });

    // this.selectedLinkedDrawings.sort((a, b) => {
    //   const fullNameA = this.getFullName(a.currentDrawing);
    //   const fullNameB = this.getFullName(b.currentDrawing);
    //   return fullNameA.localeCompare(fullNameB, undefined, { numeric: true, sensitivity: 'base' });
    // });

    this.sortDrawingsByFullName(this.selectedLinkedDrawings);

    let indexCurrent = this.availableCurrentDrawings.indexOf(currentDrawing);

    this.availableCurrentDrawings = this.getAvailableCurrentDrawings();
    this.availableNewDrawings.splice(
      this.availableNewDrawings.findIndex((item) => item.id === newDrawing.id),
      1
    );
    this.selectedCurrentDrawing = this.getDrawingByIndex(this.availableCurrentDrawings, indexCurrent); // keep selection so user can move through drawings
    this.drawingsSelectedQuantity = this.selectedLinkedDrawings.length.toString();
    newDrawing.showLinkButton = false;
  }

  getDrawingByIndex(drawings: Drawing[], index: number): Drawing {
    let drawing: Drawing = null;
    if (drawings.length) {
      // if off the end, pick the last
      if (index >= drawings.length) {
        index = drawings.length - 1;
      }

      drawing = drawings[index];
    }

    return drawing;
  }

  copyAnnotationsToNewVersions(useNewServiceEndpoint: boolean = false) {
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
        useServiceEndpoint: useNewServiceEndpoint,
      };
    });

    this.versionDrawingsFacade.orchestrateCopyAnnotations(versionDrawingRequests);
    this.copyingAnnotations.emit(versionDrawingRequests.length);
  }

  private sortDrawingsByFullName(drawings: (LinkedDrawingItem | Drawing)[]): void {
    if (!drawings || !drawings.length) return;

    drawings.sort((a, b) => {
      const fullNameA = this.getFullName('currentDrawing' in a ? a.currentDrawing : a);
      const fullNameB = this.getFullName('currentDrawing' in b ? b.currentDrawing : b);

      return fullNameA.localeCompare(fullNameB, undefined, { numeric: true, sensitivity: 'base' });
    });
  }

  private getFullName(drawing: Drawing): string {
    if (!drawing.numberText && !drawing.name) {
      return '';
    }

    if (drawing.numberText && drawing.name) {
      return `${drawing.numberText} - ${drawing.name}`;
    } else {
      return drawing.name || '';
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
