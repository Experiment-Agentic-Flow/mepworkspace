import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { sharedUserCompanySettingsQuery } from './shared-user-company-settings.selectors';

@Injectable({
  providedIn: 'root',
})
export class SharedUserCompanySettingsFacade {
  userCompanySettings$ = this.store.select(sharedUserCompanySettingsQuery.getUserCompanySettings);
  userCompanySettings = toSignal(this.userCompanySettings$);

  canvasSettings$ = this.store.select(sharedUserCompanySettingsQuery.getCanvasSettings);
  canvasSettings = toSignal(this.canvasSettings$);

  constructor(private readonly store: Store) {}
}
