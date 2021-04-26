/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { UserDetails } from '@hcworkspace/teklamep/shared/user-info';
import { ErrorState, UserInfoState } from './shared-state.reducer';

export class StateMocks {
  static get userDetails(): UserDetails {
    return {
      country: 'mockedCountry',
      email: 'email@mock.com',
      firstName: 'mockedFirstName',
      id: 'mockedId',
      lastName: 'mockedLastName',
      signUpDate: 1234567890000,
    };
  }

  static get mockUserInfoState(): UserInfoState {
    return {
      user: this.userDetails,
    };
  }

  static get mockError() {
    return {
      name: 'error',
    };
  }

  static get mockWarning() {
    return {
      name: 'warning',
      type: 'type',
    };
  }

  static get mockErrorState(): ErrorState {
    return {
      error: this.mockError,
      warning: this.mockWarning,
    };
  }
}
