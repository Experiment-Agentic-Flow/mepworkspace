/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { initialHangersState } from "./hangers.reducer";
import { getAccessToken, getDistributionKey, getHangersOptions, getHangersOptionsLoaded, getIssues, getPlatformURL, getPrepareStatus, getProgressStatus, getSessionId, getValidSelection, getTables, getTablePreferences, getDistributionPreferences } from "./hangers.selectors";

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
      DistanceFromFitting: 0.0
      },
      hangersOptionsLoaded: false,
      validSelection: false,
      table: {
        id: '5fca0b620737f008b936afb7',
        presetName: 'demo',
        distributionDimensionsList: [
          { diameter: 10, maxHangersDistance: 6 },
          { diameter: 88, maxHangersDistance: 45 },
        ],
      },
      tables: [
        {
          id: '5fca0b620737f008b936afb3',
          presetName: 'first',
          distributionDimensionsList: [
            { diameter: 1, maxHangersDistance: 63 },
            { diameter: 123, maxHangersDistance: 29 },
          ],
        },
        {
          id: '5fca0b620737f008b936afb4',
          presetName: 'second',
          distributionDimensionsList: [
            { diameter: 34, maxHangersDistance: 83 },
            { diameter: 19, maxHangersDistance: 2 },
            { diameter: 33, maxHangersDistance: 73 },
            { diameter: 55, maxHangersDistance:64 },
          ],
        },
        {
          id: '5fca0b620737f008b936afb5',
          presetName: 'third',
          distributionDimensionsList: [
            { diameter: 2, maxHangersDistance: 82 },
            { diameter: 3, maxHangersDistance: 2 },
            { diameter: 77, maxHangersDistance: 24 }
          ],
        },
        {
          id: '5fca0b620737f008b936afb6',
          presetName: 'fourth',
          distributionDimensionsList: [
            { diameter: 10, maxHangersDistance: 50 },
          ],
        },
        {
          id: '5fca0b620737f008b936afb8',
          presetName: 'fifth',
          distributionDimensionsList: [
            { diameter: 1, maxHangersDistance: 63 },
            { diameter: 123, maxHangersDistance: 29 },
            { diameter: 2, maxHangersDistance: 82 },
            { diameter: 3, maxHangersDistance: 2 },
            { diameter: 77, maxHangersDistance: 24 }
          ],
        },
      ],
      distributionPreferences: {equalDistances:false, distanceFromFitting:250, tableId:''},
  }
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
    const expectedTable = getTablePreferences(createState);
    expect(expectedTable).toEqual(initialHangersState.table);
  });

  it('Should select distributionPreferences ', () => {
    const expectedPreferences = getDistributionPreferences(createState);
    expect(expectedPreferences).toEqual(initialHangersState.distributionPreferences);
  });

});

