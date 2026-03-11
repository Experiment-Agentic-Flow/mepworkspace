import { Inject, Injectable, InjectionToken, Optional, Signal, signal } from '@angular/core';

export interface UserProfileFeatureConfig {
  canSignOut?: Signal<boolean>;
  useNewUserProfilePanel?: Signal<boolean>;
  networkUrl?: Signal<string>;
  showMCAATokenLink?: Signal<boolean>;
}

const USER_PROFILE_FEATURE_CONFIG = new InjectionToken<UserProfileFeatureConfig>('USER_PROFILE_FEATURE_CONFIG');

export function provideUserProfileFeatureConfig(configFactory: () => UserProfileFeatureConfig) {
  return {
    provide: USER_PROFILE_FEATURE_CONFIG,
    useFactory: configFactory,
  };
}

@Injectable({
  providedIn: 'root',
})
export class UserProfileFeatureConfigService {
  private readonly defaultCanSignOut = signal(true);
  private readonly defaultUseNewUserProfilePanel = signal(true);
  private readonly defaultNetworkUrl = signal('https://networkcommunity.trimble.com/estimation-mep-589');
  private readonly defaultShowMCAATokenLink = signal(false);

  constructor(@Optional() @Inject(USER_PROFILE_FEATURE_CONFIG) private config?: UserProfileFeatureConfig) {}

  get canSignOut(): Signal<boolean> {
    return this.config?.canSignOut ?? this.defaultCanSignOut;
  }

  get useNewUserProfilePanel(): Signal<boolean> {
    return this.config?.useNewUserProfilePanel ?? this.defaultUseNewUserProfilePanel;
  }

  get networkUrl(): Signal<string> {
    return this.config?.networkUrl ?? this.defaultNetworkUrl;
  }

  get showMCAATokenLink(): Signal<boolean> {
    return this.config?.showMCAATokenLink ?? this.defaultShowMCAATokenLink;
  }
}
