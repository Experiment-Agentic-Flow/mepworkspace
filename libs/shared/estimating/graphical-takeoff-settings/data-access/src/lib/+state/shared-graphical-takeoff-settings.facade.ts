import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { sharedGraphicalTakeoffSettingsQuery } from './shared-graphical-takeoff-settings.selectors';

@Injectable({
  providedIn: 'root',
})
export class SharedGraphicalTakeoffSettingsFacade {
  graphicalTakeoffSettings$ = this.store.select(sharedGraphicalTakeoffSettingsQuery.getGraphicalTakeoffSettings);
  graphicalTakeoffSettings = toSignal(this.graphicalTakeoffSettings$);

  canvasSettings$ = this.store.select(sharedGraphicalTakeoffSettingsQuery.getCanvasSettings);
  canvasSettings = toSignal(this.canvasSettings$);

  constructor(private readonly store: Store) {}
}
