import { inject, Injectable } from '@angular/core';
import { Workshop } from '@hcworkspace/fabui/shared/settings';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as SettingsActions from './settings.actions';
import { settingsQuery } from './settings.selectors';

@Injectable({ providedIn: 'root' })
export class SettingsFacade {
  readonly workshops$: Observable<Workshop[]>;
  readonly loading$: Observable<boolean>;
  readonly error$: Observable<unknown>;

  private readonly store = inject(Store);

  constructor() {
    this.workshops$ = this.store.pipe(select(settingsQuery.getWorkshops));
    this.loading$ = this.store.pipe(select(settingsQuery.getLoading));
    this.error$ = this.store.pipe(select(settingsQuery.getError));
  }

  getWorkshops(apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { apiMessagesContext } : {};
    this.store.dispatch(SettingsActions.getWorkshops(payload));
  }
}
