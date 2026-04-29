import { inject, Injectable, Signal } from '@angular/core';
import { UserProfileApi } from '@hcworkspace/shared/user-profile/api';
import { UserProfile } from '@hcworkspace/shared/user-profile/model';
import { UserProfileFacade } from '../+state/user-profile.facade';

@Injectable({
  providedIn: 'root',
})
export class UserProfileApiService implements UserProfileApi {
  private readonly facade = inject(UserProfileFacade);

  readonly profile: Signal<UserProfile> = this.facade.profile;
}
