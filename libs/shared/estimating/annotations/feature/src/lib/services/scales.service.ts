import { Injectable } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { Scale, ScaleType } from '@hcworkspace/shared/scales/model';
import { distinctUntilChanged, map } from 'rxjs/operators';
import { IsometricScalesService } from '@hcworkspace/shared/drawings/data-access';

@Injectable({
  providedIn: 'root',
})
export class ScalesService {
  scales$: Observable<Scale[]>;
  selectedScale$: Observable<Scale>;
  sortByPropertyName1 = 'name';
  sortByPropertyName2: string = undefined;
  sortOrder: 'asc' | 'desc' = 'asc';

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
      map(([scaleLists, drawing, isometricScale, isMetric, userId]) => {
        const oldScales = scaleLists[0];
        const newScales = scaleLists[1];
        const calibratedScales = scaleLists[2];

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
            scales: [...newScales, orphanedOldScale, ...calibratedScales],
            metricOrIsoScale: [...metricOrIsoScale],
          };
        }

        // The scale set on the drawing has been deleted from the new scales list
        if (!isScaleFoundInNewScalesList && drawing?.scale) {
          return {
            scales: [...newScales, drawing.scale, ...calibratedScales],
            metricOrIsoScale: [...metricOrIsoScale],
          };
        }

        return { scales: [...newScales, ...calibratedScales], metricOrIsoScale: [...metricOrIsoScale] };
      }),
      map((scaleLists: { scales: []; metricOrIsoScale: [] }) => {
        let result = 0;
        const sortedScales = scaleLists.scales.sort((a, b) => {
          let stringProperty1A: string = a[this.sortByPropertyName1];
          let stringproperty1B: string = b[this.sortByPropertyName1];
          result = stringProperty1A.localeCompare(stringproperty1B);
          if (result === 0 && this.sortByPropertyName2) {
            const numberProperty1A: number = a[this.sortByPropertyName2];
            const numberProperty1B: number = b[this.sortByPropertyName2];
            if (numberProperty1A < numberProperty1B) result = -1;
            else if (numberProperty1A > numberProperty1B) result = 1;
          }

          if (this.sortOrder === 'desc') return -result;
          return result;
        });

        // console.log([...sortedScales, ...scaleLists.metricOrIsoScale]); //!MW!
        // return [/*...sortedScales,*/ ...scaleLists.metricOrIsoScale]; //!MW!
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
