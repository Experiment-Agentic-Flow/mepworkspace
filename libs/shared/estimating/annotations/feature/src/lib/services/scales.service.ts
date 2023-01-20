import { Injectable } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';

import { StateService } from '../application-services/state.service';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { IsometricScalesService } from '@hcworkspace/shared/estimating/drawings/data-access';

@Injectable({
  providedIn: 'root',
})
export class ScalesService {
  scales$: Observable<Scale[]>;
  selectedScale$: Observable<Scale>;
  private sortByPropertyName1 = 'name';
  private sortByPropertyName2: string = undefined;
  private sortOrder: 'asc' | 'desc' = 'asc';

  constructor(private stateService: StateService, private isometricScaleService: IsometricScalesService) {
    this.scales$ = combineLatest([
      combineLatest([
        this.stateService.allScales$,
        this.stateService.allNewScales$,
        this.stateService.allCalibratedScales$,
      ]),
      this.stateService.selectedDrawing$,
      this.stateService.isometricScale$,
      this.stateService.isMetric$,
      this.stateService.userId$,
    ]).pipe(
      distinctUntilChanged(),
      map(([combinedScaleLists, drawing, isometricScale, isMetric, userId]) => {
        const filteredByUoMScaleLists = combinedScaleLists.map((scaleList) =>
          scaleList.filter((scale) => scale.drawingUoM?.isMetric === isMetric)
        );

        const oldScales = filteredByUoMScaleLists[0];
        const newScales = filteredByUoMScaleLists[1];
        const calibratedScales = filteredByUoMScaleLists[2];

        this.lookupScaleSorting(userId);

        const isScaleFoundInNewScalesList = [...newScales, ...calibratedScales].some(
          (scale) => scale.id === drawing?.scaleId
        );

        // Is the scale set via new method?
        const isNewScaleSet = isScaleFoundInNewScalesList && drawing?.scaleId === drawing?.scale?.id;

        const orphanedOldScale = oldScales.find((x) => x.id === drawing?.scaleId);
        const metricOrIsoScale = [];

        if (isometricScale && drawing?.scale?.scaleType !== ScaleType.NoScale) {
          if (isMetric) {
            metricOrIsoScale.push(this.isometricScaleService.getIsoMetricScale());
          } else {
            metricOrIsoScale.push(this.isometricScaleService.getIsoScale());
          }
        }

        if (!isNewScaleSet && drawing?.scaleId && orphanedOldScale) {
          // If scale not set with the new method and the drawing has a scale id which is not present in the 'new scales list' then
          // extract the orphaned scale from oldScales and append it to the list
          return {
            scales: [...newScales, orphanedOldScale],
            metricOrIsoScale: [...metricOrIsoScale],
            calibratedScales: [...calibratedScales],
          };
        }

        // The scale set on the drawing has been deleted from the new scales list
        if (!isScaleFoundInNewScalesList && drawing?.scale) {
          return {
            scales: [...newScales, drawing.scale],
            metricOrIsoScale: [...metricOrIsoScale],
            calibratedScales: [...calibratedScales],
          };
        }

        return {
          scales: [...newScales],
          metricOrIsoScale: [...metricOrIsoScale],
          calibratedScales: [...calibratedScales],
        };
      }),
      map((scaleLists: { scales: []; metricOrIsoScale: []; calibratedScales: [] }) => {
        const sortedScales = scaleLists.scales.sort((a, b) => {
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

        const sortedCalibratedScales = scaleLists.calibratedScales?.sort((a, b) => {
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

        return [...sortedScales, ...scaleLists.metricOrIsoScale];
      })
    );

    this.selectedScale$ = combineLatest([
      this.stateService.selectedDrawing$,
      this.stateService.activeDrawingScale$,
    ]).pipe(
      map(([selectedDrawing, activeDrawingScale]) => {
        if (selectedDrawing?.scale) {
          return selectedDrawing.scale;
        }
        return activeDrawingScale;
      })
    );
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
}
