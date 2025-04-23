import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { graphicalTakeoffSetttingsQuery } from './shared-graphical-takeoff-settings.selectors';

@Injectable({
  providedIn: 'root',
})
export class SharedGraphicalTakeoffSettingsFacade {
  graphicalTakeoffSettings$ = this.store.select(graphicalTakeoffSetttingsQuery.getGraphicalTakeoffSettings);

  constructor(private readonly store: Store) {}
}
