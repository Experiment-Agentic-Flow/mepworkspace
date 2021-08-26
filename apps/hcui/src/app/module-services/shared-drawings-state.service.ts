import { Injectable } from '@angular/core';
import { combineLatest, Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/shared/drawings/feature';
import { TakeoffService } from '@hcworkspace/hcui/old-takeoff/data-access';
import { map } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access'
import { environment } from '../../environments/environment';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { Drawing, DrawingsFacade, Scale } from '@hcworkspace/shared/drawings/data-access';
import { EstimatesFacade, MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { GraphicalTakeoffFacade } from '@hcworkspace/hcui/graphical-takeoff/data-access';

@Injectable({ providedIn: 'root' })
export class SharedDrawingsStateService extends StateService {
  lcFeatures$: Observable<boolean>;
  enableMultiSelection$: Observable<boolean> = of(false);
  enableReordering$: Observable<boolean> = of(false);
  enableNewDrawingList$: Observable<boolean>;
  enableNewScales$: Observable<boolean>;
  userId$: Observable<string>;
  allScales$: Observable<Scale[]>;
  allNewScales$: Observable<Scale[]>;
  allCalibratedScales$: Observable<Scale[]>;
  selectedDrawing$: Observable<Drawing>;
  activeDrawingScale$: Observable<Scale>;

  constructor(
    private takeoffService: TakeoffService,
    private licenseFacade:LicenseFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private drawingsFacade: DrawingsFacade,
    private scalesFacade: ScalesFacade,
    private estimatesFacade: EstimatesFacade,
    private annotationsFacade: AnnotationsFacade,
    private graphicalTakeoffFacade: GraphicalTakeoffFacade
  ) {
    super();
    const environmentFeatures = environment.features;
    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.lcFeatures$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_Features));
    this.enableNewScales$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_Scales || environmentFeatures.newScales));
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
    //TODO: This kind of logics we can move into corresponding service/facade itself as we are using
    return this.takeoffService.getAllTakeoffRecordsByDrawingId(id).pipe(map(takeoff => takeoff.auditList.length < 1));
  }
  updateAnnotationsScale(drawingId: string, scaleMultiplierRatio: number) {
    this.annotationsFacade.updateAnnotationsScale(drawingId, scaleMultiplierRatio);
  }
  updateEstimateItemsScale(drawingId: string, scaleMultiplierRatio: number) {
    this.graphicalTakeoffFacade.updateScale(drawingId, scaleMultiplierRatio);
  }
}
