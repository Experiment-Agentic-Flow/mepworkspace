import { SymbolPoint } from '@hcworkspace/data-models/estimate-models';
import { CanvasRenderSettings, CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract renderSettings$: Observable<CanvasRenderSettings>;
  abstract canvasSettings$: Observable<CanvasSettings>;
  abstract symbolPoints$: Observable<SymbolPoint[]>;
}
