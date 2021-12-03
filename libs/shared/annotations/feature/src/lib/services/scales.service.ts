import { Injectable } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { Scale } from '@hcworkspace/data-models/estimate-models';
import { distinctUntilChanged, map } from 'rxjs/operators';
import { IsometricScalesService } from '@hcworkspace/shared/drawings/data-access';
@Injectable({
  providedIn: 'root'
})
export class ScalesService {
  scales$: Observable<Scale[]>;
  selectedScale$: Observable<Scale>;

  constructor(private stateService: StateService,
    private isometricScaleService: IsometricScalesService) {
    this.scales$ = combineLatest([
      this.stateService.allScales$,
      this.stateService.allNewScales$,
      this.stateService.allCalibratedScales$,
      this.stateService.selectedDrawing$,
      this.stateService.isometricScale$,
      this.stateService.isMetric$
    ]).pipe(
      distinctUntilChanged(),
      map(([oldScales, newScales, calibratedScales, drawing, isometricScale, isMetric]) => {


        const isScaleFoundInNewScalesList = [...newScales, ...calibratedScales].some(scale => scale.id === drawing?.scaleId);

        // Is the scale set via new method?
        const isNewScaleSet = isScaleFoundInNewScalesList && drawing?.scaleId === drawing?.scale?.id;

        const orphanedOldScale = oldScales.find(x => x.id === drawing?.scaleId);
         const isoMetricScale = [];
        // console.log(isometricScale);
        //  console.log(drawing?.scale?.name === 'Not To Scale / Isometric' )
         if (isometricScale && drawing?.scale?.name !== 'Not To Scale / Isometric') {
           if (isMetric) {
             isoMetricScale.push(this.isometricScaleService.getIsoMetricScale());
           } else {
             isoMetricScale.push(this.isometricScaleService.getIsoScale());
           }
         }
        if (!isNewScaleSet && drawing?.scaleId && orphanedOldScale) {
          // If scale not set with the new method and the drawing has a scale id which is not present in the 'new scales list' then
          // extract the orphaned scale from oldScales and append it to the list.
          return [...newScales, orphanedOldScale, ...calibratedScales, ...isoMetricScale]
        }

        //The scale set on the drawing has been deleted from the new scales list.
        if (!isScaleFoundInNewScalesList && drawing?.scale) {
          return [...newScales, drawing.scale, ...calibratedScales, ...isoMetricScale]
        }

        return [...newScales, ...calibratedScales, ...isoMetricScale];
      }
      )
    );
    
    this.selectedScale$ = combineLatest([
      this.stateService.selectedDrawing$,
      this.stateService.activeDrawingScale$,
    ]).pipe(
      map(([selectedDrawing, activeDrawingScale]) =>{
          if(selectedDrawing?.scale) {
            return selectedDrawing.scale;
          }
          return activeDrawingScale;
        })
    );
  }
}
