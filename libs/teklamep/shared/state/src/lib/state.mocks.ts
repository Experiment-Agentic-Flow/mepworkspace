/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { UserDetails } from '@hcworkspace/teklamep/shared/user-info';
import { ErrorState, UserInfoState } from './shared-state.reducer';

export class StateMocks {
  static get userDetails(): UserDetails {
    return {
      localization: 'en',
      email: 'email@mock.com',
      firstName: 'mockedFirstName',
      id: 'mockedId',
      lastName: 'mockedLastName',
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
