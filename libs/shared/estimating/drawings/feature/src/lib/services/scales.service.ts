import { Injectable, OnDestroy } from '@angular/core';
import { combineLatest, Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';

import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { ScalesFacade } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { StateService } from '../application-services/state.service';
import { IsometricScalesService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';

@Injectable({
  providedIn: 'root',
})
export class ScalesService implements OnDestroy {
  private unsubscribe$ = new Subject();

  private sortByPropertyName1 = 'name';
  private sortByPropertyName2: string = undefined;
  private sortOrder: 'asc' | 'desc' = 'asc';

  scales$: Observable<Scale[]>;
  allNewScales$: Observable<Scale[]>;

  constructor(
    private scalesFacade: ScalesFacade,
    private estimatesFacade: EstimatesFacade,
    private stateService: StateService,
    private isometricScaleService: IsometricScalesService,
    private drawingsFacade: DrawingsFacade
  ) {
    this.allNewScales$ = combineLatest([
      this.scalesFacade.scales$,
      this.estimatesFacade.selectedEstimateMeasurementSystem$,
      this.stateService.isometricScale$,
      this.stateService.isMetric$,
      this.stateService.userId$,
      this.drawingsFacade.allCalibratedDrawingScales$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([scales, measurementSystem, isometricScale, isMetric, userId, calibratedScales]) => {
        scales = scales.filter((scale) => scale.drawingUoM?.isMetric === isMetric);
        calibratedScales = calibratedScales.filter((scale) => scale.drawingUoM?.isMetric === isMetric);
        this.lookupScaleSorting(userId);

        const allNewScales =
          measurementSystem === MeasurementSystem.UsScale
            ? scales.filter((scale) => scale.scaleType !== ScaleType.Metric)
            : scales.filter((scale) => scale.scaleType !== ScaleType.Imperial);

        const sortedScales = allNewScales.sort((a, b) => {
          const stringProperty1A: string = a[this.sortByPropertyName1];
          const stringproperty1B: string = b[this.sortByPropertyName1];
          let result = stringProperty1A.localeCompare(stringproperty1B);
          if (result === 0 && this.sortByPropertyName2) {
            const numberProperty1A: number = a[this.sortByPropertyName2];
            const numberProperty1B: number = b[this.sortByPropertyName2];
            if (numberProperty1A < numberProperty1B) result = -1;
            else if (numberProperty1A > numberProperty1B) result = 1;
          }

          if (this.sortOrder === 'desc') return -result;
          return result;
        });

        const sortedCalibratedScales = calibratedScales.sort((a, b) => {
          const stringProperty1A: string = a[this.sortByPropertyName1];
          const stringproperty1B: string = b[this.sortByPropertyName1];
          let result = stringProperty1A.localeCompare(stringproperty1B);
          if (result === 0 && this.sortByPropertyName2) {
            const numberProperty1A: number = a[this.sortByPropertyName2];
            const numberProperty1B: number = b[this.sortByPropertyName2];
            if (numberProperty1A < numberProperty1B) result = -1;
            else if (numberProperty1A > numberProperty1B) result = 1;
          }

          if (this.sortOrder === 'desc') return -result;
          return result;
        });

        sortedCalibratedScales?.forEach((scale) => {
          if (scale != null) {
            sortedScales.push(scale);
          }
        });

        if (isometricScale) {
          if (isMetric) {
            sortedScales.push(this.isometricScaleService.getIsoMetricScale());
          } else {
            sortedScales.push(this.isometricScaleService.getIsoScale());
          }
        }

        return sortedScales;
      })
    );

    this.scales$ = this.allNewScales$;
  }

  lookupScaleSorting(userId: string) {
    let gridStateString = localStorage.getItem('user-settings-scales-state-' + userId);
    const gridState = gridStateString ? JSON.parse(gridStateString) : undefined;
    if (gridState?.columns) {
      if (gridState.columns[0].sortIndex !== undefined) {
        this.sortByPropertyName1 = 'name';
        this.sortByPropertyName2 = undefined;
        this.sortOrder = gridState.columns[0].sortOrder;
      } else if (gridState.columns[1].sortIndex !== undefined) {
        this.sortByPropertyName1 = 'screenUnitType';
        this.sortByPropertyName2 = 'screenLength';
        this.sortOrder = gridState.columns[1].sortOrder;
      } else if (gridState.columns[2].sortIndex !== undefined) {
        this.sortByPropertyName1 = 'drawingUnitType';
        this.sortByPropertyName2 = 'drawingLength';
        this.sortOrder = gridState.columns[2].sortOrder;
      }
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
