import { Injectable } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { Scale, ScaleType } from '@hcworkspace/shared/scales/model';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { map } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { IsometricScalesService } from '@hcworkspace/shared/estimating/drawings/data-access';
@Injectable({
  providedIn: 'root',
})
export class ScalesService {
  scales$: Observable<Scale[]>;
  allNewScales$: Observable<any[]>;
  constructor(
    private scalesFacade: ScalesFacade,
    private estimatesFacade: EstimatesFacade,
    private stateService: StateService,
    private isometricScaleService: IsometricScalesService
  ) {
    this.allNewScales$ = combineLatest([
      this.scalesFacade.scales$,
      this.estimatesFacade.selectedEstimateMeasurementSystem$,
      this.stateService.isometricScale$,
      this.stateService.isMetric$,
    ]).pipe(
      map(([scales, measurementSystem, isometricScale, isMetric]) => {
        const allNewScales =
          measurementSystem === MeasurementSystem.UsScale
            ? scales.filter((scale) => scale.scaleType !== ScaleType.Metric)
            : scales.filter((scale) => scale.scaleType !== ScaleType.Imperial);
        if (isometricScale) {
          if (isMetric) {
            allNewScales.push(this.isometricScaleService.getIsoMetricScale());
          } else {
            allNewScales.push(this.isometricScaleService.getIsoScale());
          }
        }
        return allNewScales;
      })
    );
    this.scales$ = this.allNewScales$;
  }
}
