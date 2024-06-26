import { Action } from '@ngrx/store';
import { CircuitProtectionDeviceType, DeviceDataId, Ocpd, PDKey, ProtectiveDevice, ProtectiveDeviceType } from '../../../../../common/data-access/src/lib/common.models';
import { getCombinationSuccess, getDeviceSuccess, getFilteredSuccess } from './protectivedevice.actions'; // Import the necessary module or file
import {
  initialProtectivedeviceState,
  protectivedeviceReducer,
} from './protectivedevice.reducer';
import { GetCombinationResponse, GetFilteredResponse, GetFilteredResponseOptions } from './protectivedevice.models';

describe('Protectivedevice Reducer', () => {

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
          } as DeviceDataId,
          category: "c1",
          manufacturer: "m1_display",
          family: "f1_display",
          type: "t1_display",
          protection: "p1_display",
          ratings: [1, 2, 3, 4]
        }],
        options: {
          categories: [{ value: "c1", count: 1 }],
          manufacturers: [{ value: "m1", count: 2 }],
          families: [{ value: "f1", count: 3 }],
          types: [{ value: "t1", count: 4 }],
          protections: [{ value: "p1", count: 5 }],
        } as GetFilteredResponseOptions
      } as GetFilteredResponse

      const action = getFilteredSuccess({ getFilteredResponse: getFilteredResponse });
      const result = protectivedeviceReducer(initialProtectivedeviceState, action);
      let expectedResult = {
        loaded: true,
        getFilteredResponse: getFilteredResponse
      }

      expect(result).toEqual(expectedResult);
    });
  });

  describe('getCombinationSuccess action', () => {
    it('should update ocpd in the state with the getCombinationSuccess data', () => {
      initialProtectivedeviceState.ocpd = null;

      let getCombinationResponse = {
        ocpd: {
          isOcpdMandatory: true,
          protectiveDevice: {
            protectiveDeviceType: {
              pdKey: {
                manufacturer: "m1",
                family: "f1",
                type: "t1",
                protection: "p1"
              } as PDKey,
              circuitProtectionDeviceType: CircuitProtectionDeviceType.Ocpd,
            } as ProtectiveDeviceType,
            isAutoRating: true,
            rating: -1,
            manufacturer: "m1_display",
            family: "f1_display",
            type: "t1_display",
            protection: "p1_display",
          } as ProtectiveDevice
        } as Ocpd
      } as GetCombinationResponse;

      const action = getCombinationSuccess({ getCombinationResponse: getCombinationResponse });
      const result = protectivedeviceReducer(initialProtectivedeviceState, action);
      let expectedResult = {
        loaded: true,
        ocpd: getCombinationResponse.ocpd
      }

      expect(result).toEqual(expectedResult);
    });
  });

  describe('getDeviceSuccess action', () => {
    it('should update ocpd (without updatedRating) in the state with the getDeviceSuccess data', () => {
      initialProtectivedeviceState.ocpd = {
        isOcpdMandatory: true,
        protectiveDevice: {
          protectiveDeviceType: {
            pdKey: {
              manufacturer: "m1",
              family: "f1",
              type: "t1",
              protection: "p1"
            } as PDKey,
            circuitProtectionDeviceType: CircuitProtectionDeviceType.Ocpd,
          } as ProtectiveDeviceType,
          isAutoRating: true,
          rating: -1,
          manufacturer: "m1_display",
          family: "f1_display",
          type: "t1_display",
          protection: "p1_display",
        } as ProtectiveDevice
      } as Ocpd;

      let getDeviceResponse = {
        id: {
          manufacturer: "m2",
          family: "f2",
          type: "t2",
          protection: "p2"
        } as DeviceDataId,
        category: "c1",
        manufacturer: "m2_display",
        family: "f2_display",
        type: "t2_display",
        protection: "p2_display",
        ratings: [1, 2, 3, 4]
      };
      let deviceType = CircuitProtectionDeviceType.Ocpd;

      const action = getDeviceSuccess({ getDeviceResponse: getDeviceResponse, deviceType: deviceType, isAutoRating: false, rating: 4 });
      const result = protectivedeviceReducer(initialProtectivedeviceState, action);
      let expectedResult = {
        loaded: true,
        ocpd: {
          isOcpdMandatory: true,
          protectiveDevice: {
            protectiveDeviceType: {
              pdKey: {
                manufacturer: "m2",
                family: "f2",
                type: "t2",
                protection: "p2"
              } as PDKey,
              circuitProtectionDeviceType: CircuitProtectionDeviceType.Ocpd,
            } as ProtectiveDeviceType,
            isAutoRating: false,
            rating: 4,
            manufacturer: "m2_display",
            family: "f2_display",
            type: "t2_display",
            protection: "p2_display",
          } as ProtectiveDevice
        } as Ocpd
      }

      expect(result).toEqual(expectedResult);
    });

    it('should update ocpd (with updatedRating) in the state with the getDeviceSuccess data', () => {
      initialProtectivedeviceState.ocpd = {
        isOcpdMandatory: true,
        protectiveDevice: {
          protectiveDeviceType: {
            pdKey: {
              manufacturer: "m1",
              family: "f1",
              type: "t1",
              protection: "p1"
            } as PDKey,
            circuitProtectionDeviceType: CircuitProtectionDeviceType.Ocpd,
          } as ProtectiveDeviceType,
          isAutoRating: true,
          rating: -1,
          manufacturer: "m1_display",
          family: "f1_display",
          type: "t1_display",
          protection: "p1_display",
        } as ProtectiveDevice
      } as Ocpd;

      let getDeviceResponse = {
        id: {
          manufacturer: "m2",
          family: "f2",
          type: "t2",
          protection: "p2"
        } as DeviceDataId,
        category: "c1",
        manufacturer: "m2_display",
        family: "f2_display",
        type: "t2_display",
        protection: "p2_display",
        ratings: [1, 2, 3, 4]
      };
      let deviceType = CircuitProtectionDeviceType.Ocpd;
      // rating 5 is not included in getDeviceResponse.ratings: [1, 2, 3, 4]
      let rating = 5

      const action = getDeviceSuccess({ getDeviceResponse: getDeviceResponse, deviceType: deviceType, isAutoRating: false, rating: rating });
      const result = protectivedeviceReducer(initialProtectivedeviceState, action);
      let expectedResult = {
        loaded: true,
        ocpd: {
          isOcpdMandatory: true,
          protectiveDevice: {
            protectiveDeviceType: {
              pdKey: {
                manufacturer: "m2",
                family: "f2",
                type: "t2",
                protection: "p2"
              } as PDKey,
              circuitProtectionDeviceType: CircuitProtectionDeviceType.Ocpd,
            } as ProtectiveDeviceType,
            isAutoRating: false,
            // because rating 5 is not included in getDeviceResponse.ratings: [1, 2, 3, 4]
            // the first value in getDeviceResponse.ratings will be chosen
            rating: 1,
            manufacturer: "m2_display",
            family: "f2_display",
            type: "t2_display",
            protection: "p2_display",
          } as ProtectiveDevice
        } as Ocpd
      }

      expect(result).toEqual(expectedResult);
    });

    it('should not update the ocpd in the state with the getDeviceSuccess data', () => {
      initialProtectivedeviceState.ocpd = {
        isOcpdMandatory: true,
        protectiveDevice: {
          protectiveDeviceType: {
            pdKey: {
              manufacturer: "m1",
              family: "f1",
              type: "t1",
              protection: "p1"
            } as PDKey,
            circuitProtectionDeviceType: CircuitProtectionDeviceType.Ocpd,
          } as ProtectiveDeviceType,
          isAutoRating: true,
          rating: -1,
          manufacturer: "m1_display",
          family: "f1_display",
          type: "t1_display",
          protection: "p1_display",
        } as ProtectiveDevice
      } as Ocpd;

      let getDeviceResponse = {
        id: {
          manufacturer: "m2",
          family: "f2",
          type: "t2",
          protection: "p2"
        } as DeviceDataId,
        category: "c1",
        manufacturer: "m2_display",
        family: "f2_display",
        type: "t2_display",
        protection: "p2_display",
        ratings: [1, 2, 3, 4]
      };
      let deviceType = CircuitProtectionDeviceType.AddOnRcd;

      const action = getDeviceSuccess({ getDeviceResponse: getDeviceResponse, deviceType: deviceType, isAutoRating: false, rating: 4 });
      const result = protectivedeviceReducer(initialProtectivedeviceState, action);
      let expectedResult = {
        loaded: true,
        ocpd: initialProtectivedeviceState.ocpd
      }

      expect(result).toEqual(expectedResult);
    });
  });
});
