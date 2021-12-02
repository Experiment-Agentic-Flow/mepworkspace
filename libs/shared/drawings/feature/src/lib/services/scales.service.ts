import { Injectable } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { Scale, ScaleType } from '@hcworkspace/data-models/estimate-models';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { MeasurementSystem } from '@hcworkspace/shared/estimates/model';
import { map } from 'rxjs/operators';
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
