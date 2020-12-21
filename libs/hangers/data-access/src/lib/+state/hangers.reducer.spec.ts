/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { initialHangersState, hangersReducer } from './hangers.reducer';
import * as initActions from './hangers-initialize.actions';

describe('ReducerTests', () => {
  it('InitDistributionSuccess reducer test', () => {
    // Arrange
    const expectedAccessToken = 'dummy-access-token';
    const expectedSessionId = 'dummy-session-Id';
    const expectedDistributionKey = 'dummy-distribution-key';
    const expectedPlatformURL = 'dummy-platform-url';
    const action = initActions.InitDistributionSuccess({
      accessToken: 'dummy-access-token',
      sessionId: 'dummy-session-Id',
      distributionKey: 'dummy-distribution-key',
      platformURL: 'dummy-platform-url'
    });

    // Act
    const newState = hangersReducer(initialHangersState, action);

    // Assert
    expect(newState.accessToken).toBe(expectedAccessToken);
    expect(newState.sessionId).toBe(expectedSessionId);
    expect(newState.distributionKey).toBe(expectedDistributionKey);
    expect(newState.platformURL).toBe(expectedPlatformURL);
  });
});
