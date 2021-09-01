import { Injectable } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import {  ScaleType } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../application-services/state.service';
import { DrawingsFacade, Scale } from '@hcworkspace/shared/drawings/data-access';
import { distinctUntilChanged, map } from 'rxjs/operators';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { EstimatesFacade, MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
@Injectable({
  providedIn: 'root'
})
export class ScalesService {
  scales$: Observable<Scale[]>;
  allNewScales$: Observable<any[]>;
  enableNewScales$: Observable<boolean>;
  constructor(private drawingsFacade: DrawingsFacade,
    private scalesFacade: ScalesFacade,
    private estimatesFacade: EstimatesFacade,
    private stateService: StateService
  ) {
    this.enableNewScales$ = this.stateService.enableNewScales$;
    this.allNewScales$ = combineLatest([this.scalesFacade.scales$, this.estimatesFacade.selectedEstimateMeasurementSystem$]).pipe(
      map(([scales, measurementSystem]) => {
        return measurementSystem === MeasurementSystem.UsScale
        ? scales.filter(scale => scale.scaleType !== ScaleType.Metric)
        : scales.filter(scale => scale.scaleType !== ScaleType.Imperial)
      })
    );
    this.scales$ = combineLatest([
      this.drawingsFacade.allScales$,
      this.allNewScales$,
      this.drawingsFacade.allCalibratedDrawingScales$,
      this.drawingsFacade.selectedDrawing$,
      this.enableNewScales$,
    ]).pipe(
      distinctUntilChanged(),
      map(([oldScales, newScales, calibratedScales, drawing, isNewScalesFeatureEnabled]) => {
        if (!isNewScalesFeatureEnabled) {
          return [...oldScales];  //Remember: oldScales have calibrated scales in them!
        }

        const isScaleFoundInNewScalesList = [...newScales, ...calibratedScales].some(scale => scale.id === drawing?.scaleId);

        // Is the scale set via new method?
        const isNewScaleSet = isScaleFoundInNewScalesList && drawing?.scaleId === drawing?.scale?.id;

        const orphanedOldScale = oldScales.find(x => x.id === drawing?.scaleId);

        if (!isNewScaleSet && drawing?.scaleId && orphanedOldScale) {
          // If scale not set with the new method and the drawing has a scale id which is not present in the 'new scales list' then
          // extract the orphaned scale from oldScales and append it to the list.
          return [...newScales, orphanedOldScale, ...calibratedScales]
        }

        //The scale set on the drawing has been deleted from the new scales list.
        if (!isScaleFoundInNewScalesList && drawing?.scale) {
          return [...newScales, drawing.scale, ...calibratedScales]
        }

        return [...newScales, ...calibratedScales];
      }
      )
    );

  }
}
