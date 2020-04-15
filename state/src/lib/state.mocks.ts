/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { UserDetails } from 'libs/shared/user-info/src/lib/models/user-details.models';
import { UserInfoState } from './shared-state.reducer';

export class StateMocks {
  static get userDetails(): UserDetails {
    return {
      country: 'mockedCountry',
      email: 'email@mock.com',
      firstName: 'mockedFirstName',
      id: 'mockedId',
      lastName: 'mockedLastName',
      signUpDate: 1234567890000
    };
  }

  static get mockUserInfoState(): UserInfoState {
    return {
      user: this.userDetails
    };
  }
}
