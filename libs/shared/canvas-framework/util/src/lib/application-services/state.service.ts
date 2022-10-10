import { SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';
import { CanvasRenderSettings, CanvasSettings } from '@hcworkspace/shared/estimating/user-settings/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract renderSettings$: Observable<CanvasRenderSettings>;
  abstract canvasSettings$: Observable<CanvasSettings>;
  abstract symbolPoints$: Observable<SymbolPoint[]>;
}
