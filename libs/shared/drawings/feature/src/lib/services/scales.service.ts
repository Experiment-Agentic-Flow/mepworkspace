import { Injectable } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { ScaleType } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../application-services/state.service';
import { DrawingsFacade, Scale } from '@hcworkspace/shared/drawings/data-access';
import { distinctUntilChanged, map } from 'rxjs/operators';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { MeasurementSystem } from '@hcworkspace/shared/estimates/model';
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
      this.enableNewScales$
    ]).pipe(
      distinctUntilChanged(),
      map(([oldScales, newScales, isNewScalesFeatureEnabled]) => {
        if (!isNewScalesFeatureEnabled) {
          return [...oldScales];  //Remember: oldScales have calibrated scales in them!
        }

        return [...newScales];

      }
      )
    );

  }
}
