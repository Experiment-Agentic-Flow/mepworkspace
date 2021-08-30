import { Injectable } from '@angular/core';
import { combineLatest, Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/shared/drawings/feature';
import { map } from 'rxjs/operators';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { Drawing, DrawingsFacade, Scale } from '@hcworkspace/shared/drawings/data-access';
import { EstimatesFacade, MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { GraphicalTakeoffFacade } from '@hcworkspace/hcui/graphical-takeoff/data-access';

@Injectable({ providedIn: 'root' })
export class SharedDrawingsStateService extends StateService {
  lcFeatures$: Observable<boolean> = of(true);
  enableMultiSelection$: Observable<boolean> = of(true);
  enableReordering$: Observable<boolean> = of(true);
  enableNewScales$: Observable<boolean> = of(true);
  allScales$: Observable<Scale[]>;
  allNewScales$: Observable<Scale[]>;
  allCalibratedScales$: Observable<Scale[]>;
  selectedDrawing$: Observable<Drawing>;
  activeDrawingScale$: Observable<Scale>;

  userId$: Observable<string>;
  
  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private drawingsFacade: DrawingsFacade,
    private scalesFacade: ScalesFacade,
    private estimatesFacade: EstimatesFacade,
    private annotationsFacade: AnnotationsFacade,
    private graphicalTakeoffFacade: GraphicalTakeoffFacade
  ) {
    super();
    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.allScales$ = this.drawingsFacade.allScales$;
    this.allCalibratedScales$ = this.drawingsFacade.allCalibratedDrawingScales$;
    this.allNewScales$ = combineLatest([this.scalesFacade.scales$, this.estimatesFacade.selectedEstimateMeasurementSystem$]).pipe(
      map(([scales, measurementSystem]) =>{
        return measurementSystem === MeasurementSystem.UsScale
          ? scales.filter(scale => scale.scaleType !== 'Metric')
          : scales.filter(scale => scale.scaleType !== 'Imperial')
      })
    );
    this.selectedDrawing$ = this.drawingsFacade.selectedDrawing$;
  }

  canDeleteDrawing(id: string): Observable<boolean> {
    return of(false);
  }
  updateAnnotationsScale(drawingId: string, scaleMultiplierRatio: number) {
    this.annotationsFacade.updateAnnotationsScale(drawingId, scaleMultiplierRatio);
  }
  updateEstimateItemsScale(drawingId: string, scaleMultiplierRatio: number) {
    this.graphicalTakeoffFacade.updateScale(drawingId, scaleMultiplierRatio);
  }
}
