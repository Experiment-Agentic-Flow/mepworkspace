import { Signal } from '@angular/core';
import { UserProfile } from '@hcworkspace/shared/user-profile/model';

export abstract class UserProfileApi {
  abstract readonly profile: Signal<UserProfile>;
}
