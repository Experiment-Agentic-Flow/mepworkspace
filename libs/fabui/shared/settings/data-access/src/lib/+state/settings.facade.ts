import { Injectable, inject } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as SettingsActions from './settings.actions';
import { settingsQuery } from './settings.selectors';

@Injectable({ providedIn: 'root' })
export class SettingsFacade {
  readonly workshops$: Observable<string[]>;
  readonly loading$: Observable<boolean>;
  readonly error$: Observable<unknown>;

  private readonly store = inject(Store);

  constructor() {
    this.workshops$ = this.store.pipe(select(settingsQuery.getWorkshops));
    this.loading$ = this.store.pipe(select(settingsQuery.getLoading));
    this.error$ = this.store.pipe(select(settingsQuery.getError));
  }

  getSettings(): void {
    this.store.dispatch(SettingsActions.getSettings());
  }
}
