import { CanvasRenderSettings, CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract canSelectMultipleAnnotationGroups$: Observable<boolean>;
  abstract renderSettings$: Observable<CanvasRenderSettings>;
  abstract canvasSettings$: Observable<CanvasSettings>;
  abstract symbolPoints$: Observable<SymbolPoint[]>;
  abstract enableTrimbleConnectProjects$: Observable<boolean>;
}
