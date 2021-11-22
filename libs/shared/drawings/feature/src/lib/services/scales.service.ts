import { Injectable } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { Scale, ScaleType } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../application-services/state.service';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { distinctUntilChanged, map } from 'rxjs/operators';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { EstimatesFacade, MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
@Injectable({
  providedIn: 'root'
})
export class ScalesService {
  scales$: Observable<Scale[]>;
  allNewScales$: Observable<any[]>;
  constructor(
    private scalesFacade: ScalesFacade,
    private estimatesFacade: EstimatesFacade
  ) {
    this.allNewScales$ = combineLatest([this.scalesFacade.scales$, this.estimatesFacade.selectedEstimateMeasurementSystem$]).pipe(
      map(([scales, measurementSystem]) => {
        return measurementSystem === MeasurementSystem.UsScale
        ? scales.filter(scale => scale.scaleType !== ScaleType.Metric)
        : scales.filter(scale => scale.scaleType !== ScaleType.Imperial)
      })
    );
    this.scales$ = this.allNewScales$
  }
}
