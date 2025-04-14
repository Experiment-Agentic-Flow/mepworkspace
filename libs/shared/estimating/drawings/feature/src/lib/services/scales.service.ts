import { Injectable, OnDestroy } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ScalesFacade } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade, IsometricScalesService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { uniqBy } from 'lodash';
import { Subject, combineLatest } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Injectable({
  providedIn: 'root',
})
export class ScalesService implements OnDestroy {
  private unsubscribe$ = new Subject<void>();

  private sortByPropertyName1 = 'name';
  private sortByPropertyName2: string = undefined;
  private sortOrder: 'asc' | 'desc' = 'asc';

  scales$ = combineLatest([
    this.scalesFacade.scales$,
    this.estimatesApi.selectedEstimateMeasurementSystem$,
    this.estimatesApi.isMetric$,
    this.authenticateApi.userId$,
    this.drawingsFacade.allCalibratedDrawingScales$,
    this.drawingsFacade.allActiveDrawings$,
  ]).pipe(
    takeUntil(this.unsubscribe$),
    map(([scales, measurementSystem, isMetric, userId, calibratedScales, activeDrawings]) => {
      scales = scales.filter((scale) => scale.drawingUoM?.isMetric === isMetric);
      calibratedScales = calibratedScales.filter((scale) => scale.drawingUoM?.isMetric === isMetric);
      this.lookupScaleSorting(userId);

      const allNewScales =
        measurementSystem === MeasurementSystem.UsScale
          ? scales.filter((scale) => scale.scaleType !== ScaleType.Metric)
          : scales.filter((scale) => scale.scaleType !== ScaleType.Imperial);

      // add scales from active drawings that which has been deleted from the scales list
      const drawingsScales = activeDrawings
        .map((drawing) => drawing.scale)
        .filter((s) => s && s.scaleType !== ScaleType.Calibrated && s.scaleType !== ScaleType.NoScale);
      const distinctScales = uniqBy(drawingsScales, 'id');
      const drawingScalesNotInScales = distinctScales.filter(
        (drawingScale) => !allNewScales.some((scale) => scale.id === drawingScale.id)
      );

      allNewScales.push(...drawingScalesNotInScales);

      this.sortScaleList(allNewScales);
      this.sortScaleList(calibratedScales);

      allNewScales.push(...calibratedScales);

      if (isMetric) {
        allNewScales.push(this.isometricScaleService.getIsoMetricScale());
      } else {
        allNewScales.push(this.isometricScaleService.getIsoScale());
      }

      return allNewScales;
    })
  );

  scales = toSignal(this.scales$);

  private sortScaleList(scales: Scale[]) {
    scales.sort((a, b) => {
      const stringProperty1A: string = a[this.sortByPropertyName1];
      const stringProperty1B: string = b[this.sortByPropertyName1];
      let result = stringProperty1A.localeCompare(stringProperty1B);
      if (result === 0 && this.sortByPropertyName2) {
        const numberProperty1A: number = a[this.sortByPropertyName2];
        const numberProperty1B: number = b[this.sortByPropertyName2];
        if (numberProperty1A < numberProperty1B) result = -1;
        else if (numberProperty1A > numberProperty1B) result = 1;
      }

      if (this.sortOrder === 'desc') {
        return -result;
      }

      return result;
    });
  }

  constructor(
    private scalesFacade: ScalesFacade,
    private estimatesApi: EstimatesApi,
    private isometricScaleService: IsometricScalesService,
    private drawingsFacade: DrawingsFacade,
    private authenticateApi: AuthenticateApi,
  ) {}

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
