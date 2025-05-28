import { Signal } from '@angular/core';
import {
  CanvasSettings,
  GraphicalTakeoffSettings,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { Observable } from 'rxjs';

export abstract class SharedGraphicalTakeoffSettingsApi {
  readonly graphicalTakeoffSettings$: Observable<GraphicalTakeoffSettings>;
  readonly graphicalTakeoffSettings: Signal<GraphicalTakeoffSettings>;
  readonly canvasSettings$: Observable<CanvasSettings>;
  readonly canvasSettings: Signal<CanvasSettings>;
}
