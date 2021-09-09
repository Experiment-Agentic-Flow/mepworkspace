import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/shared/drawings/feature';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { GraphicalTakeoffFacade } from '@hcworkspace/hcui/graphical-takeoff/data-access';

@Injectable({ providedIn: 'root' })
export class SharedDrawingsStateService extends StateService {
  lcFeatures$: Observable<boolean> = of(true);
  enableMultiSelection$: Observable<boolean> = of(true);
  enableReordering$: Observable<boolean> = of(true);
  enableNewScales$: Observable<boolean> = of(true);
  drawingIdsHasAnnotations$: Observable<string[]>;

  userId$: Observable<string>;

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private annotationsFacade: AnnotationsFacade,
    private graphicalTakeoffFacade: GraphicalTakeoffFacade
  ) {
    super();
    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.drawingIdsHasAnnotations$ = this.annotationsFacade.drawingIdsHasAnnotations$;
  }

  canDeleteDrawing(id: string): Observable<boolean> {
    return of(false);
  }

  getDrawingsWithAnnotations(estimateId: string) {
    this.annotationsFacade.getDrawingsWithAnnotations(estimateId);
  }
  updateAnnotationsScale(drawingId: string, scaleMultiplierRatio: number) {
    this.annotationsFacade.updateAnnotationsScale(drawingId, scaleMultiplierRatio);
  }
  updateEstimateItemsScale(drawingId: string, scaleMultiplierRatio: number) {
    this.graphicalTakeoffFacade.updateScale(drawingId, scaleMultiplierRatio);
  }
}
