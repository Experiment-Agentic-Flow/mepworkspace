import { Action } from '@ngrx/store';
import { ApplyResponse, CircuitProtectionDeviceType, DeviceCombinationEntityByLocationId } from '../../../../../common/data-access/src/lib/common.models';
import { applyCombinationChangesSuccess, changeDeviceUpdateCombinationOptions, getBulkCombinationOptionsSuccess, getCombinationOptionsForConductorSuccess, getCombinationOptionsSuccess, getCurrentlySelectedDeviceSuccess, getFilteredSuccess, updateCombinationOptionsSuccess } from './protectivedevice.actions'; // Import the necessary module or file
import {
  initialProtectivedeviceState,
  protectivedeviceReducer
} from './protectivedevice.reducer';

jest.mock('../../../../../../shared/platform/gainsight/model/src/lib/models/gainsight-user', () => ({
  GainsightUser: jest.fn().mockImplementation(() => ({}))
}));

describe('Protectivedevice Reducer', () => {
  // Common test data constants
  const mockOcpdDevice = {
    id: "ocpd_id1",
    protectiveDeviceType: {
      pdKey: {
        manufacturer: "m1",
        family: "f1",
        type: "t1",
        protection: "p1"
      },
      circuitProtectionDeviceType: CircuitProtectionDeviceType.Ocpd,
    },
    isAutoRating: true,
    rating: -1,
    manufacturer: "m1_display",
    family: "f1_display",
    type: "t1_display",
    protection: "p1_display",
  };

  const mockRcdDevice = {
    id: "rcd_id1",
    protectiveDeviceType: {
      pdKey: {
        manufacturer: "m11",
        family: "f11",
        type: "t11",
        protection: "p11"
      },
      circuitProtectionDeviceType: CircuitProtectionDeviceType.Ocpd,
    },
    isAutoRating: true,
    rating: -1,
    manufacturer: "m11_display",
    family: "f11_display",
    type: "t11_display",
    protection: "p11_display",
  };

  const mockAfddDevice = {
    id: "afdd_id1",
    protectiveDeviceType: {
      pdKey: {
        manufacturer: "m111",
        family: "f111",
        type: "t111",
        protection: "p111"
      },
      circuitProtectionDeviceType: CircuitProtectionDeviceType.Ocpd,
    },
    isAutoRating: true,
    rating: -1,
    manufacturer: "m111_display",
    family: "f111_display",
    type: "t111_display",
    protection: "p111_display",
  };

  const mockDeviceCombinationEntity = {
    currentState: {
      ocpd: mockOcpdDevice,
      rcd: mockRcdDevice,
      afdd: mockAfddDevice
    },
    options: {
      ocpd: {
        isMandatory: true,
        hasRcd: true,
        hasAfdd: true
      }
    }
  };

  const mockDeviceCombinationEntityWithConductor = {
    currentState: {
      ocpd: mockOcpdDevice,
      rcd: mockRcdDevice,
      afdd: mockAfddDevice
    },
    options: {
      ocpd: {
        isMandatory: true,
        hasRcd: true,
        hasAfdd: true
      },
      conductor: {
        ownerId: "ownerId",
        locationId: "locationId",
        isConnectedUpstream: true
      }
    }
  };

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = protectivedeviceReducer(initialProtectivedeviceState, action);

      expect(result).toBe(initialProtectivedeviceState);
    });
  });

  describe('getFilteredSuccess action', () => {
    it('should update getFilteredResponse in the state with the getFilteredSuccess data', () => {
      initialProtectivedeviceState.getFilteredResponse = undefined;

      let getFilteredResponse = {
        pageIndex: 0,
        totalItems: 1,
        items: [{
          id: {
            manufacturer: "m1",
            family: "f1",
            type: "t1",
            protection: "p1"
          },
          category: "c1",
          manufacturer: "m1_display",
          family: "f1_display",
          type: "t1_display",
          protection: "p1_display",
          ratings: [1, 2, 3, 4],
          hasRcd: true,
          hasAfdd: true,
          hidden: true,
        }],
        options: {
          categories: [{ value: "c1", count: 1 }],
          manufacturers: [{ value: "m1", count: 2 }],
          families: [{ value: "f1", count: 3 }],
          types: [{ value: "t1", count: 4 }],
          protections: [{ value: "p1", count: 5 }],
        }
      };

      const action = getFilteredSuccess({ getFilteredResponse: getFilteredResponse });
      const result = protectivedeviceReducer(initialProtectivedeviceState, action);
      let expectedResult = {
        error: null,
        isApplying: false,
        loaded: true,
        getFilteredResponse: getFilteredResponse
      };

      expect(result).toEqual(expectedResult);
    });
  });

  describe('getCombinationOptionsSuccess action', () => {
    it('should update the state with the getCombinationOptionsSuccess data', () => {
      initialProtectivedeviceState.deviceCombinationEntity = undefined;

      const action = getCombinationOptionsSuccess({ deviceCombinationEntity: mockDeviceCombinationEntity });
      const result = protectivedeviceReducer(initialProtectivedeviceState, action);
      let expectedResult = {
        error: null,
        isApplying: false,
        loaded: true,
        deviceCombinationEntity: mockDeviceCombinationEntity
      };

      expect(result).toEqual(expectedResult);
    });
  });

  describe('updateCombinationOptions action', () => {
    it('should update the state with the updateCombinationOptionsSuccess data', () => {
      initialProtectivedeviceState.deviceCombinationEntity = undefined;

      const action = updateCombinationOptionsSuccess({ deviceCombinationEntity: mockDeviceCombinationEntity });
      const result = protectivedeviceReducer(initialProtectivedeviceState, action);
      let expectedResult = {
        error: null,
        isApplying: false,
        loaded: true,
        deviceCombinationEntity: mockDeviceCombinationEntity
      };

      expect(result).toEqual(expectedResult);
    });
  });

  describe('applyCombinationChangesSuccess action', () => {
    it('should applyCombinationChangesSuccess action', () => {
      initialProtectivedeviceState.deviceCombinationEntity = undefined;
      const applyResponse = {
        success: true,
        errors: ["Warning1", "Warning2"]
      } as ApplyResponse;

      const action = applyCombinationChangesSuccess({ applyResponse: applyResponse });
      const result = protectivedeviceReducer(initialProtectivedeviceState, action);
      let expectedResult = {
        error: null,
        isApplying: false,
        loaded: true,
        applySuccess: applyResponse.success,
        applyErrors: applyResponse.errors
      };

      expect(result).toEqual(expectedResult);
    });
  });

  describe('getCurrentlySelectedDeviceSuccess action', () => {
    it('should update currentlySelectedDevice in the state with the getCurrentlySelectedDeviceSuccess data', () => {
      initialProtectivedeviceState.deviceCombinationEntity = undefined;
      initialProtectivedeviceState.getFilteredResponse = undefined;
      initialProtectivedeviceState.currentlySelectedDeviceData = undefined;

      let getDeviceResponse = {
        id: {
          manufacturer: "m1",
          family: "f1",
          type: "t1",
          protection: "p1"
        },
        category: "c1",
        manufacturer: "m1_display",
        family: "f1_display",
        type: "t1_display",
        protection: "p1_display",
        ratings: [1, 2, 3, 4],
        hasRcd: true,
        hasAfdd: true,
        hidden: true,
      };

      const action = getCurrentlySelectedDeviceSuccess({ getDeviceResponse: getDeviceResponse });
      const result = protectivedeviceReducer(initialProtectivedeviceState, action);
      let expectedResult = {
        error: null,
        isApplying: false,
        loaded: true,
        currentlySelectedDeviceData: getDeviceResponse
      };

      expect(result).toEqual(expectedResult);
    });
  });


  it('should update the state with the getCombinationOptionsForConductorSuccess data', () => {
    initialProtectivedeviceState.deviceCombinationEntity = undefined;

    const action = getCombinationOptionsForConductorSuccess({ deviceCombinationEntity: mockDeviceCombinationEntityWithConductor });
    const result = protectivedeviceReducer(initialProtectivedeviceState, action);
    let expectedResult = {
      error: null,
      isApplying: false,
      loaded: true,
      deviceCombinationEntity: mockDeviceCombinationEntityWithConductor
    };

    expect(result).toEqual(expectedResult);
  });

  it('should update the state with the getBulkCombinationOptionsSuccess data', () => {
    initialProtectivedeviceState.deviceCombinationEntity = undefined;

    const deviceByLocationId: DeviceCombinationEntityByLocationId = {
      'location1': mockDeviceCombinationEntityWithConductor
    };

    const action = getBulkCombinationOptionsSuccess({ getBulkCombinationOptionsResponse: deviceByLocationId });
    const result = protectivedeviceReducer(initialProtectivedeviceState, action);
    let expectedResult = {
      error: null,
      isApplying: false,
      loaded: true,
      getBulkCombinationOptionsResponse: deviceByLocationId
    };

    expect(result).toEqual(expectedResult);
  });

  describe('changeDeviceUpdateCombinationOptions action', () => {
    it('should update currentState in deviceCombinationEntity when deviceCombinationEntity exists', () => {
      const existingDeviceCombinationEntity = {
        currentState: {
          ocpd: mockOcpdDevice,
          rcd: undefined,
          afdd: undefined
        },
        options: {
          ocpd: {
            isMandatory: true,
            hasRcd: true,
            hasAfdd: true
          }
        }
      };

      const newCurrentState = {
        ocpd: {
          id: "ocpd_id2",
          protectiveDeviceType: {
            pdKey: {
              manufacturer: "m2",
              family: "f2",
              type: "t2",
              protection: "p2"
            },
            circuitProtectionDeviceType: CircuitProtectionDeviceType.Ocpd,
          },
          isAutoRating: false,
          rating: 20,
          manufacturer: null,
          family: null,
          type: null,
          protection: null
        },
        rcd: undefined,
        afdd: undefined
      };

      const stateWithDevice = {
        ...initialProtectivedeviceState,
        deviceCombinationEntity: existingDeviceCombinationEntity,
        loaded: true
      };

      const action = changeDeviceUpdateCombinationOptions({
        projectId: 'project1',
        ownerId: 'owner1',
        locationId: 'location1',
        currentState: newCurrentState
      });

      const result = protectivedeviceReducer(stateWithDevice, action);

      const expectedResult = {
        error: null,
        isApplying: false,
        loaded: false,
        deviceCombinationEntity: {
          ...existingDeviceCombinationEntity,
          currentState: newCurrentState
        }
      };

      expect(result).toEqual(expectedResult);
    });

    it('should keep deviceCombinationEntity undefined when no existing entity is in state', () => {
      const stateWithoutDevice = {
        ...initialProtectivedeviceState,
        deviceCombinationEntity: undefined
      };

       const newCurrentState = {
        ocpd: {
          id: "ocpd_id2",
          protectiveDeviceType: {
            pdKey: {
              manufacturer: "m2",
              family: "f2",
              type: "t2",
              protection: "p2"
            },
            circuitProtectionDeviceType: CircuitProtectionDeviceType.Ocpd,
          },
          isAutoRating: false,
          rating: 20,
          manufacturer: null,
          family: null,
          type: null,
          protection: null
        },
        rcd: undefined,
        afdd: undefined
      };

      const action = changeDeviceUpdateCombinationOptions({
        projectId: 'project1',
        ownerId: 'owner1',
        locationId: 'location1',
        currentState: newCurrentState
      });

      const result = protectivedeviceReducer(stateWithoutDevice, action);

      const expectedResult = {
        error: null,
        isApplying: false,
        loaded: false,
        deviceCombinationEntity: undefined
      };

      expect(result).toEqual(expectedResult);
    });
  });
});