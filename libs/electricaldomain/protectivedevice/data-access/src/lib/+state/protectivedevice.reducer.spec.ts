import { Action } from '@ngrx/store';
import { CircuitProtectionDeviceType } from '../../../../../common/data-access/src/lib/common.models';
import { getCombinationOptionsSuccess, getCurrentlySelectedDeviceSuccess, getDeviceSuccess, getFilteredSuccess } from './protectivedevice.actions'; // Import the necessary module or file
import {
  initialProtectivedeviceState,
  protectivedeviceReducer
} from './protectivedevice.reducer';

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
          },
          category: "c1",
          manufacturer: "m1_display",
          family: "f1_display",
          type: "t1_display",
          protection: "p1_display",
          ratings: [1, 2, 3, 4],
          hasRcd: true,
          hasAfdd: true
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
        loaded: true,
        getFilteredResponse: getFilteredResponse
      };

      expect(result).toEqual(expectedResult);
    });
  });


  describe('getCombinationSuccess action', () => {
    it('should update ocpd, rcd and afdd in the state with the getCombinationSuccess data', () => {
      initialProtectivedeviceState.deviceCombinationEntity = undefined;

      let deviceCombinationEntity = {
        currentState: {
          ocpd: {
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
          },
          rcd: {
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
          },
          afdd: {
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
          }
        },
        options: {
          ocpd: {
            isMandatory: true,
            hasRcd: true,
            hasAfdd: true
          }
        }
      };

      const action = getCombinationOptionsSuccess({ deviceCombinationEntity: deviceCombinationEntity });
      const result = protectivedeviceReducer(initialProtectivedeviceState, action);
      let expectedResult = {
        loaded: true,
        deviceCombinationEntity: deviceCombinationEntity
      };

      expect(result).toEqual(expectedResult);
    });
  });

  describe('getDeviceSuccess action for ocpd', () => {
    it('should update ocpd (without updatedRating) in the state with the getDeviceSuccess data', () => {
      initialProtectivedeviceState.deviceCombinationEntity = {
        currentState: {
          ocpd: {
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
          },
        },
        options: {
          ocpd: {
            isMandatory: true,
            hasRcd: false,
            hasAfdd: false
          }
        }
      };

      let getDeviceResponse = {
        id: {
          manufacturer: "m2",
          family: "f2",
          type: "t2",
          protection: "p2"
        },
        category: "c1",
        manufacturer: "m2_display",
        family: "f2_display",
        type: "t2_display",
        protection: "p2_display",
        ratings: [1, 2, 3, 4],
        hasRcd: true,
        hasAfdd: true
      };
      let deviceType = CircuitProtectionDeviceType.Ocpd;

      const action = getDeviceSuccess({ getDeviceResponse: getDeviceResponse, deviceType: deviceType, isAutoRating: false, rating: 4 });
      const result = protectivedeviceReducer(initialProtectivedeviceState, action);
      let expectedResult = {
        loaded: true,
        deviceCombinationEntity: {
          currentState: {
            ocpd: {
              id: "ocpd_id1",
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
              rating: 4,
              manufacturer: "m2_display",
              family: "f2_display",
              type: "t2_display",
              protection: "p2_display",
            },
          },
          options: {
            ocpd: {
              isMandatory: true,
              hasRcd: true,
              hasAfdd: true
            }
          }
        }
      };

      expect(result).toEqual(expectedResult);
    });

    it('should update ocpd (with updatedRating) in the state with the getDeviceSuccess data', () => {
      initialProtectivedeviceState.deviceCombinationEntity = {
        currentState: {
          ocpd: {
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
          },
        },
        options: {
          ocpd: {
            isMandatory: true,
            hasRcd: false,
            hasAfdd: false
          }
        }
      };

      let getDeviceResponse = {
        id: {
          manufacturer: "m2",
          family: "f2",
          type: "t2",
          protection: "p2"
        },
        category: "c1",
        manufacturer: "m2_display",
        family: "f2_display",
        type: "t2_display",
        protection: "p2_display",
        ratings: [1, 2, 3, 4],
        hasRcd: true,
        hasAfdd: true
      };
      let deviceType = CircuitProtectionDeviceType.Ocpd;
      // rating 5 is not included in getDeviceResponse.ratings: [1, 2, 3, 4]
      let rating = 5

      const action = getDeviceSuccess({ getDeviceResponse: getDeviceResponse, deviceType: deviceType, isAutoRating: false, rating: rating });
      const result = protectivedeviceReducer(initialProtectivedeviceState, action);
      let expectedResult = {
        loaded: true,
        deviceCombinationEntity: {
          currentState: {
            ocpd: {
              id: "ocpd_id1",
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
              // because rating 5 is not included in getDeviceResponse.ratings: [1, 2, 3, 4]
              // the first value in getDeviceResponse.ratings will be chosen
              rating: 1,
              manufacturer: "m2_display",
              family: "f2_display",
              type: "t2_display",
              protection: "p2_display",
            },
          },
          options: {
            ocpd: {
              isMandatory: true,
              hasRcd: true,
              hasAfdd: true
            }
          }
        }
      };

      expect(result).toEqual(expectedResult);
    });

    it('should not update the ocpd in the state with the getDeviceSuccess data because of nonexistent Device Type', () => {
      initialProtectivedeviceState.deviceCombinationEntity = {
        currentState: {
          ocpd: {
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
          },
        },
        options: {
          ocpd: {
            isMandatory: true,
            hasRcd: false,
            hasAfdd: false
          }
        }
      };

      let getDeviceResponse = {
        id: {
          manufacturer: "m2",
          family: "f2",
          type: "t2",
          protection: "p2"
        },
        category: "c1",
        manufacturer: "m2_display",
        family: "f2_display",
        type: "t2_display",
        protection: "p2_display",
        ratings: [1, 2, 3, 4],
        hasRcd: true,
        hasAfdd: true
      };
      let deviceType = 42; // Nonexistent deviceType

      const action = getDeviceSuccess({ getDeviceResponse: getDeviceResponse, deviceType: deviceType, isAutoRating: false, rating: 4 });
      const result = protectivedeviceReducer(initialProtectivedeviceState, action);
      let expectedResult = {
        loaded: true,
        deviceCombinationEntity: initialProtectivedeviceState.deviceCombinationEntity
      }

      expect(result).toEqual(expectedResult);
    });

    it('should update ocpd (with null PDKey) (without updatedRating) in the state with the getDeviceSuccess data', () => {
      initialProtectivedeviceState.deviceCombinationEntity = {
        currentState: {
          ocpd: {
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
          },
        },
        options: {
          ocpd: {
            isMandatory: true,
            hasRcd: false,
            hasAfdd: false
          }
        }
      };

      let getDeviceResponse = {
        id: null,
        category: "c1",
        manufacturer: "m2_display",
        family: "f2_display",
        type: "t2_display",
        protection: "p2_display",
        ratings: [1, 2, 3, 4],
        hasRcd: true,
        hasAfdd: true
      };
      let deviceType = CircuitProtectionDeviceType.Ocpd;

      const action = getDeviceSuccess({ getDeviceResponse: getDeviceResponse, deviceType: deviceType, isAutoRating: false, rating: 4 });
      const result = protectivedeviceReducer(initialProtectivedeviceState, action);
      let expectedResult = {
        loaded: true,
        deviceCombinationEntity: {
          currentState: {
            ocpd: {
              id: "ocpd_id1",
              protectiveDeviceType: {
                pdKey: {
                  manufacturer: "",
                  family: "",
                  type: "",
                  protection: ""
                },
                circuitProtectionDeviceType: CircuitProtectionDeviceType.Ocpd,
              },
              isAutoRating: false,
              rating: 4,
              manufacturer: "m2_display",
              family: "f2_display",
              type: "t2_display",
              protection: "p2_display",
            },
          },
          options: {
            ocpd: {
              isMandatory: true,
              hasRcd: true,
              hasAfdd: true
            }
          }
        }
      };

      expect(result).toEqual(expectedResult);
    });
  });

  describe('getDeviceSuccess action for rcd', () => {
    it('should update rcd (without updatedRating) in the state with the getDeviceSuccess data', () => {
      initialProtectivedeviceState.deviceCombinationEntity = {
        currentState: {
          ocpd: undefined,
          rcd: {
            id: "rcd_id1",
            protectiveDeviceType: {
              pdKey: {
                manufacturer: "m11",
                family: "f11",
                type: "t11",
                protection: "p11"
              },
              circuitProtectionDeviceType: CircuitProtectionDeviceType.AddOnRcd,
            },
            isAutoRating: true,
            rating: -1,
            manufacturer: "m11_display",
            family: "f11_display",
            type: "t11_display",
            protection: "p11_display",
          }
        },
        options: {
          ocpd: {
            isMandatory: false,
            hasRcd: false,
            hasAfdd: false
          }
        }
      };

      let getDeviceResponse = {
        id: {
          manufacturer: "m22",
          family: "f22",
          type: "t22",
          protection: "p22"
        },
        category: "c22",
        manufacturer: "m22_display",
        family: "f22_display",
        type: "t22_display",
        protection: "p22_display",
        ratings: [1, 2, 3, 4],
        hasRcd: false,
        hasAfdd: false
      };
      let deviceType = CircuitProtectionDeviceType.AddOnRcd;

      const action = getDeviceSuccess({ getDeviceResponse: getDeviceResponse, deviceType: deviceType, isAutoRating: false, rating: 4 });
      const result = protectivedeviceReducer(initialProtectivedeviceState, action);
      let expectedResult = {
        loaded: true,
        deviceCombinationEntity: {
          currentState: {
            rcd: {
              id: "rcd_id1",
              protectiveDeviceType: {
                pdKey: {
                  manufacturer: "m22",
                  family: "f22",
                  type: "t22",
                  protection: "p22"
                },
                circuitProtectionDeviceType: CircuitProtectionDeviceType.AddOnRcd,
              },
              isAutoRating: false,
              rating: 4,
              manufacturer: "m22_display",
              family: "f22_display",
              type: "t22_display",
              protection: "p22_display",
            },
          },
          options: {
            ocpd: {
              isMandatory: false,
              hasRcd: false,
              hasAfdd: false
            }
          }
        }
      };

      expect(result).toEqual(expectedResult);
    });
  });

  describe('getDeviceSuccess action for afdd', () => {
    it('should update afdd (without updatedRating) in the state with the getDeviceSuccess data', () => {
      initialProtectivedeviceState.deviceCombinationEntity = {
        currentState: {
          ocpd: undefined,
          rcd: undefined,
          afdd: {
            id: "afdd_id1",
            protectiveDeviceType: {
              pdKey: {
                manufacturer: "m11",
                family: "f11",
                type: "t11",
                protection: "p11"
              },
              circuitProtectionDeviceType: CircuitProtectionDeviceType.AddOnAfdd,
            },
            isAutoRating: true,
            rating: -1,
            manufacturer: "m11_display",
            family: "f11_display",
            type: "t11_display",
            protection: "p11_display",
          }
        },
        options: {
          ocpd: {
            isMandatory: false,
            hasRcd: false,
            hasAfdd: false
          }
        }
      };

      let getDeviceResponse = {
        id: {
          manufacturer: "m22",
          family: "f22",
          type: "t22",
          protection: "p22"
        },
        category: "c22",
        manufacturer: "m22_display",
        family: "f22_display",
        type: "t22_display",
        protection: "p22_display",
        ratings: [1, 2, 3, 4],
        hasRcd: false,
        hasAfdd: false
      };
      let deviceType = CircuitProtectionDeviceType.AddOnAfdd;

      const action = getDeviceSuccess({ getDeviceResponse: getDeviceResponse, deviceType: deviceType, isAutoRating: false, rating: 4 });
      const result = protectivedeviceReducer(initialProtectivedeviceState, action);
      let expectedResult = {
        loaded: true,
        deviceCombinationEntity: {
          currentState: {
            afdd: {
              id: "afdd_id1",
              protectiveDeviceType: {
                pdKey: {
                  manufacturer: "m22",
                  family: "f22",
                  type: "t22",
                  protection: "p22"
                },
                circuitProtectionDeviceType: CircuitProtectionDeviceType.AddOnAfdd,
              },
              isAutoRating: false,
              rating: 4,
              manufacturer: "m22_display",
              family: "f22_display",
              type: "t22_display",
              protection: "p22_display",
            },
          },
          options: {
            ocpd: {
              isMandatory: false,
              hasRcd: false,
              hasAfdd: false
            }
          }
        }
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
        hasAfdd: true
      };

      const action = getCurrentlySelectedDeviceSuccess({ getDeviceResponse: getDeviceResponse });
      const result = protectivedeviceReducer(initialProtectivedeviceState, action);
      let expectedResult = {
        loaded: true,
        currentlySelectedDeviceData: getDeviceResponse
      };

      expect(result).toEqual(expectedResult);
    });
  });
});