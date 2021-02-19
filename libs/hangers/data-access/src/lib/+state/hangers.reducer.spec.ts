/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { initialHangersState, hangersReducer } from './hangers.reducer';
import * as initActions from './hangers-initialize.actions';
import { Table } from '../models/table.model';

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

  it('InitPreferencesSuccess reducer test', () => {
    // Arrange
    const expectedDistributionPreferences = {equalDistances:false, distanceFromFitting:250, tableId:''};
    const action = initActions.InitPreferencesSuccess({
      distributionPreferences: {equalDistances:false, distanceFromFitting:250, tableId:''}
    });

    // Act
    const newState = hangersReducer(initialHangersState, action);

    // Assert
    expect(newState.distributionPreferences).toEqual(expectedDistributionPreferences);
  });

  it('InitTableSuccess reducer test', () => {
    // Arrange
    const expectedTable = {
      id : '',
      presetName: '',
      distributionDimensionsList: null
    }
    const action = initActions.InitTableSuccess({
      table: {
        id : '',
        presetName: '',
        distributionDimensionsList: null
      }
    });

    // Act
    const newState = hangersReducer(initialHangersState, action);

    // Assert
    expect(newState.table).toEqual(expectedTable);
  });

  it('InitTablesSuccess reducer test', () => {
    // Arrange
    const expectedTables: Table[] = [{id : '',
    presetName: '',
    distributionDimensionsList: null}];
    const action = initActions.InitTablesSuccess({
      tables: [{id : '',
      presetName: '',
      distributionDimensionsList: null}]
    });

    // Act
    const newState = hangersReducer(initialHangersState, action);

    // Assert
    expect(newState.tables).toEqual(expectedTables);
  });

  it('UpdateValidSelection reducer test', () => {
    // Arrange
    const expectedValidSelection = true;
    const action = initActions.UpdateValidSelection({
      validSelection: true
    });

    // Act
    const newState = hangersReducer(initialHangersState, action);

    // Assert
    expect(newState.validSelection).toBe(expectedValidSelection);
  });
});
