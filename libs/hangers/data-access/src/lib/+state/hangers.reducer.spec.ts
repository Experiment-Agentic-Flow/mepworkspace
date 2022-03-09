/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { initialHangersState, hangersReducer } from './hangers.reducer';
import * as initActions from './hangers-initialize.actions';
import * as statusActions from './hangers-status.actions';
import * as startActions from './hangers-start.actions';
import * as applyModelActions from './hangers-apply-model.actions';
import { Table } from '../models/table.model';

describe('ReducerTests', () => {
  it('InitDistribution reducer test', () => {
    // Arrange
    const expectedValidSelection = { spinnerLabel: 'Processing distribution', spinnerVisible: true };
    const action = initActions.InitDistribution({ spinnerLabel: 'Processing distribution', spinnerVisible: true });

    // Act
    const newState = hangersReducer(initialHangersState, action);

    // Assert
    expect(newState.spinnerLabel).toBe(expectedValidSelection.spinnerLabel);
    expect(newState.spinnerVisible).toBe(expectedValidSelection.spinnerVisible);
  });
  
  it('InitDistributionSuccess reducer test', () => {
    // Arrange
    const expectedDistributionKey = 'dummy-distribution-key';
    const action = initActions.InitDistributionSuccess({
      distributionKey: 'dummy-distribution-key',
    });

    // Act
    const newState = hangersReducer(initialHangersState, action);

    // Assert
    expect(newState.distributionKey).toBe(expectedDistributionKey);
  });

  it('InitPreferencesSuccess reducer test', () => {
    // Arrange
    const expectedDistributionPreferences = { equalDistances: false, distanceFromFitting: 250, tableId: '' };
    const action = initActions.InitPreferencesSuccess({
      distributionPreferences: { equalDistances: false, distanceFromFitting: 250, tableId: '' },
    });

    // Act
    const newState = hangersReducer(initialHangersState, action);

    // Assert
    expect(newState.distributionPreferences).toEqual(expectedDistributionPreferences);
  });

  it('InitTableSuccess reducer test', () => {
    // Arrange
    const expectedTable = {
      id: '',
      presetName: '',
      distributionDimensionsList: null,
    };
    const action = initActions.InitTableSuccess({
      table: {
        id: '',
        presetName: '',
        distributionDimensionsList: null,
      },
    });

    // Act
    const newState = hangersReducer(initialHangersState, action);

    // Assert
    expect(newState.table).toEqual(expectedTable);
  });

  it('InitTablesSuccess reducer test', () => {
    // Arrange
    const expectedTables: Table[] = [{ id: '', presetName: '', distributionDimensionsList: null }];
    const action = initActions.InitTablesSuccess({
      tables: [{ id: '', presetName: '', distributionDimensionsList: null }],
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
      validSelection: true,
    });

    // Act
    const newState = hangersReducer(initialHangersState, action);

    // Assert
    expect(newState.validSelection).toBe(expectedValidSelection);
  });

  it('UpdateEqualDistance reducer test', () => {
    // Arrange
    const expectedUseEqualDistance = true;
    const action = initActions.UpdateEqualDistance({
      useEqualDistance: true,
    });

    // Act
    const newState = hangersReducer(initialHangersState, action);

    // Assert
    expect(newState.distributionPreferences.equalDistances).toBe(expectedUseEqualDistance);
  });

  it('UpdateDistanceFromFitting reducer test', () => {
    // Arrange
    const expectedDistance = 300;
    const action = initActions.UpdateDistanceFromFitting({
      distance: 300,
    });

    // Act
    const newState = hangersReducer(initialHangersState, action);

    // Assert
    expect(newState.distributionPreferences.distanceFromFitting).toBe(expectedDistance);
  });

  it('UpdateTableId reducer test', () => {
    // Arrange
    const expectedTableId = '3';
    const action = initActions.UpdateTableId({
      tableId: '3',
    });

    // Act
    const newState = hangersReducer(initialHangersState, action);

    // Assert
    expect(newState.distributionPreferences.tableId).toBe(expectedTableId);
  });

  it('PollDistributionSuccess reducer test', () => {
    // Arrange
    const progressStatus = 'Succeded';
    const action = statusActions.PollDistributionSuccess();

    // Act
    const newState = hangersReducer(initialHangersState, action);

    // Assert
    expect(newState.progressStatus).toBe(progressStatus);
  });

  it('PollDistributionSuccess reducer test', () => {
    // Arrange
    const progressStatus = 'Poll';
    const action = startActions.StartDistributionSuccess();

    // Act
    const newState = hangersReducer(initialHangersState, action);

    // Assert
    expect(newState.progressStatus).toBe(progressStatus);
  });

  it('PollDistributionSuccess reducer test', () => {
    // Arrange
    const validSelection = true;
    const spinnerVisible = false;
    const progressStatus = 'Canceled';
    const action = statusActions.PollDistributionCanceled();

    // Act
    const newState = hangersReducer(initialHangersState, action);

    // Assert
    expect(newState.validSelection).toBe(validSelection);
    expect(newState.spinnerVisible).toBe(spinnerVisible);
    expect(newState.progressStatus).toBe(progressStatus);
  });

  it('PollDistributionCanceledNoWarnings reducer test', () => {
    // Arrange
    const validSelection = true;
    const spinnerVisible = false;
    const warningVisible = false;
    const progressStatus = 'Canceled';
    const action = statusActions.PollDistributionCanceledNoWarnings();

    // Act
    const newState = hangersReducer(initialHangersState, action);

    // Assert
    expect(newState.validSelection).toBe(validSelection);
    expect(newState.spinnerVisible).toBe(spinnerVisible);
    expect(newState.warningVisible).toBe(warningVisible);
    expect(newState.progressStatus).toBe(progressStatus);
  });

  it('PollApplyModel reducer test', () => {
    // Arrange
    const spinnerLabel = 'Dummy-spinnerLabel';
    const spinnerVisible = true;
    const action = applyModelActions.PollApplyModel({ spinnerLabel: spinnerLabel, spinnerVisible: spinnerVisible });

    // Act
    const newState = hangersReducer(initialHangersState, action);

    // Assert
    expect(newState.spinnerLabel).toBe(spinnerLabel);
    expect(newState.spinnerVisible).toBe(spinnerVisible);
  });

  it('ApplyModelFinished reducer test', () => {
    // Arrange
    const spinnerLabel = 'Dummy-spinnerLabel';
    const validSelection = true;
    const spinnerVisible = true;
    const action = applyModelActions.ApplyModelFinished({ spinnerLabel: spinnerLabel, spinnerVisible: spinnerVisible });

    // Act
    const newState = hangersReducer(initialHangersState, action);

    // Assert
    expect(newState.validSelection).toBe(spinnerVisible);
    expect(newState.spinnerLabel).toBe(spinnerLabel);
    expect(newState.spinnerVisible).toBe(spinnerVisible);
  });
});
