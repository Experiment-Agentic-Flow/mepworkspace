/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HarcodedUserTables } from '../repositories/harcoded-user-tables.repository';
import { initialHangersState } from './hangers.reducer';
import {
  getAccessToken,
  getDistributionKey,
  getHangersOptions,
  getHangersOptionsLoaded,
  getIssues,
  getPlatformURL,
  getPrepareStatus,
  getProgressStatus,
  getSessionId,
  getValidSelection,
  getTables,
  getTablePreferences,
  getDistributionPreferences,
  getSpinnerLabel,
  getSpinnerVisible,
  getWarningVisible,
} from './hangers.selectors';

const createState = {
  hangers: {
    accessToken: '',
    sessionId: '',
    distributionKey: '',
    progressStatus: '',
    prepareStatus: '',
    issues: [],
    platformURL: '',
    hangersOptions: {
      TableName: '',
      EqualDistances: false,
      DistanceFromFitting: 0.0,
    },
    hangersOptionsLoaded: false,
    validSelection: false,
    table: HarcodedUserTables.Table,
    tables: HarcodedUserTables.Tables,
    distributionPreferences: { equalDistances: false, distanceFromFitting: 250, tableId: HarcodedUserTables.Table.id },
    spinnerLabel: '',
    spinnerVisible: false,
    warningVisible: false,
  },
};

describe('HangersSelectorTest', () => {
  it('Should select accessToken ', () => {
    const expectedAccesToken = getAccessToken(createState);
    expect(expectedAccesToken).toEqual(initialHangersState.accessToken);
  });

  it('Should select sessionId ', () => {
    const expectedSessionId = getSessionId(createState);
    expect(expectedSessionId).toEqual(initialHangersState.sessionId);
  });

  it('Should select distributionKey ', () => {
    const expectedDistributionKey = getDistributionKey(createState);
    expect(expectedDistributionKey).toEqual(initialHangersState.distributionKey);
  });

  it('Should select prepareStatus ', () => {
    const expectedPrepareStatus = getPrepareStatus(createState);
    expect(expectedPrepareStatus).toEqual(initialHangersState.prepareStatus);
  });

  it('Should select progressStatus ', () => {
    const expectedProgressStatus = getProgressStatus(createState);
    expect(expectedProgressStatus).toEqual(initialHangersState.progressStatus);
  });

  it('Should select issues ', () => {
    const expectedIssues = getIssues(createState);
    expect(expectedIssues).toEqual(initialHangersState.issues);
  });

  it('Should select platformURL ', () => {
    const expectedPlatformURL = getPlatformURL(createState);
    expect(expectedPlatformURL).toEqual(initialHangersState.platformURL);
  });

  it('Should select hangersOptions ', () => {
    const expectedHangersOptions = getHangersOptions(createState);
    expect(expectedHangersOptions).toEqual(initialHangersState.hangersOptions);
  });

  it('Should select hangersOptionsLoaded ', () => {
    const expectedHangersOptionsLoaded = getHangersOptionsLoaded(createState);
    expect(expectedHangersOptionsLoaded).toEqual(initialHangersState.hangersOptionsLoaded);
  });

  it('Should select validSelection ', () => {
    const expectedHangersValidSelection = getValidSelection(createState);
    expect(expectedHangersValidSelection).toEqual(initialHangersState.validSelection);
  });

  it('Should select tables ', () => {
    const expectedTables = getTables(createState);
    expect(expectedTables).toEqual(initialHangersState.tables);
  });

  it('Should select table ', () => {
    const expectedTable = getSpinnerLabel(createState);
    expect(expectedTable).toEqual(initialHangersState.spinnerLabel);
  });

  it('Should select Spinner Visible ', () => {
    const expectedSpinnerVisible = getSpinnerVisible(createState);
    expect(expectedSpinnerVisible).toEqual(initialHangersState.spinnerVisible);
  });

  it('Should select Warning Visible ', () => {
    const expectedWarningVisible = getWarningVisible(createState);
    expect(expectedWarningVisible).toEqual(initialHangersState.warningVisible);
  });

  it('Should select table preferences', () => {
    const expectedTable = getTablePreferences(createState);
    expect(expectedTable).toEqual(initialHangersState.table);
  });

  it('Should select distributionPreferences ', () => {
    const expectedPreferences = getDistributionPreferences(createState);
    expect(expectedPreferences).toEqual(initialHangersState.distributionPreferences);
  });
});
