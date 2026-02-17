import { Inject, Injectable, InjectionToken, Optional, signal, Signal } from '@angular/core';

export interface UserCompanySettingsConfig {
  readonly feature_companyDetails?: Signal<boolean>;
  readonly feature_aiSymbolLibrary?: Signal<boolean>;
}

export const USER_COMPANY_SETTINGS_CONFIG = new InjectionToken<UserCompanySettingsConfig>(
  'USER_COMPANY_SETTINGS_CONFIG'
);

export function provideUserCompanySettingsConfig(configFactory: () => UserCompanySettingsConfig) {
  return { provide: USER_COMPANY_SETTINGS_CONFIG, useFactory: configFactory };
}

@Injectable({
  providedIn: 'root',
})
export class UserCompanySettingsFeatures {
  constructor(@Optional() @Inject(USER_COMPANY_SETTINGS_CONFIG) private config: UserCompanySettingsConfig) {}

  readonly companyDetails = this.config?.feature_companyDetails || signal(false);
  readonly aiSymbolLibrary = this.config?.feature_aiSymbolLibrary || signal(false);
}
