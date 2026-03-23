import { Inject, Injectable, InjectionToken, Optional, Signal, signal } from '@angular/core';

export interface UserProfileConfig {
  canSignOut?: Signal<boolean>;
  isNewUserProfileEnabled?: Signal<boolean>;
  networkUrl?: Signal<string>;
  showMCAATokenLink?: Signal<boolean>;
}

const USER_PROFILE_CONFIG = new InjectionToken<UserProfileConfig>('USER_PROFILE_CONFIG');

export function provideUserProfileConfig(configFactory: () => UserProfileConfig) {
  return {
    provide: USER_PROFILE_CONFIG,
    useFactory: configFactory,
  };
}

@Injectable({
  providedIn: 'root',
})
export class UserProfileConfigService {
  private readonly defaultCanSignOut = signal(true);
  private readonly defaultIsNewUserProfileEnabled = signal(false);
  private readonly defaultNetworkUrl = signal('https://networkcommunity.trimble.com/estimation-mep-589');
  private readonly defaultShowMCAATokenLink = signal(false);

  constructor(@Optional() @Inject(USER_PROFILE_CONFIG) private config?: UserProfileConfig) {}

  get canSignOut(): Signal<boolean> {
    return this.config?.canSignOut ?? this.defaultCanSignOut;
  }

  get isNewUserProfileEnabled(): Signal<boolean> {
    return this.config?.isNewUserProfileEnabled ?? this.defaultIsNewUserProfileEnabled;
  }

  get networkUrl(): Signal<string> {
    return this.config?.networkUrl ?? this.defaultNetworkUrl;
  }

  get showMCAATokenLink(): Signal<boolean> {
    return this.config?.showMCAATokenLink ?? this.defaultShowMCAATokenLink;
  }
}
