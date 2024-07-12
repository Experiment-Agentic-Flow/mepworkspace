import { MatchSelection } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import {
  CanvasSettings,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract selectedSubJob$: Observable<SubJob>; 
  abstract currentDrawingScale$: Observable<any>;
  abstract canvasSettings$: Observable<CanvasSettings>;
  abstract currentAdderOrElevationValue$: Observable<number>;
  abstract activeDrawingScale$: Observable<Scale>;

  abstract updateCurrentAdderOrElevationValue(currentAdderOrElevationValue?: number);
  abstract selectDrawing(drawingId: any): any
  abstract setScaleOnDrawing(scale, activeDrawing): void;
  abstract saveCalibratedDrawingScale(calibratedScale: Scale);
  abstract updateSelectedMatches(matchSelections: MatchSelection[]);
  abstract canDeleteLinkedAnnotations();

}