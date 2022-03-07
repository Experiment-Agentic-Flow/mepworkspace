import { CanvasRenderSettings, CanvasSettings } from '@hcworkspace/shared/user-settings/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract renderSettings$: Observable<CanvasRenderSettings>;
  abstract canvasSettings$: Observable<CanvasSettings>;
}
