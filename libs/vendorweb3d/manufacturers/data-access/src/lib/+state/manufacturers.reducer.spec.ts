import { initialState, manufacturersReducer } from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { Action } from '@ngrx/store';
import * as ManufacturersActions from './manufacturers.actions';
import { manufacturersMockData } from '@hcworkspace/vendorweb3d/manufacturers/model';

describe('Manufacturers Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const result = manufacturersReducer(
      {
        manufacturersData: {
          itemCount: null,
          totalPages: null,
          totalItems: null,
          items: [],
          pageNumber: null,
          pageSize: null,
        },
        loading: false,
        errorMessage: null,
      },
      action
    );

    expect(result).toStrictEqual(initialState);
  });

  describe('Load Manufacturers', () => {
    it('should update the state with the load manufacturers', () => {
      const props = {
        pageNum: 1,
        pageSize: 10,
        apiVer: '1.0',
      };
      const action = ManufacturersActions.loadManufacturers(props);

      const newState = manufacturersReducer(initialState, action);

      expect(newState.loading).toBeTruthy();
    });
  });

  describe('Update Manufacturers State', () => {
    it('should update the state with the restored state', () => {
      const restoredState = {
        manufacturersData: {
          itemCount: 1,
          totalPages: null,
          totalItems: null,
          items: [],
          pageNumber: null,
          pageSize: null,
        },
        loading: false,
        errorMessage: null,
      };

      const action = ManufacturersActions.updateManufecturersState({ restoredState });
      const currentState = {
        ...initialState,
        manufacturersData: {
          itemCount: null,
          totalPages: null,
          totalItems: null,
          items: [],
          pageNumber: null,
          pageSize: null,
        },
      };

      const newState = manufacturersReducer(currentState, action);

      expect(newState).toEqual({
        ...currentState,
        ...restoredState,
      });
    });
  });

  describe('Load Manufacturers Success', () => {
    it('should update the state with the loaded manufacturers', () => {
      const action = ManufacturersActions.loadManufacturersSuccess({ manufacturersData: manufacturersMockData });

      const newState = manufacturersReducer(initialState, action);
      expect(newState.manufacturersData).toEqual(manufacturersMockData);
    });
  });

  describe('Load Manufacturers Failure', () => {
    it('should set manufacturers loading to false and set errorMessage', () => {
      const errorMessage = 'Test Error';
      const action = ManufacturersActions.loadManufacturersFailure({ errorMessage });

      const result = manufacturersReducer(initialState, action);

      expect(result.loading).toBeFalsy();
      expect(result.errorMessage).toEqual(errorMessage);
    });
  });

  describe('resetState', () => {
    it('should reset current state to initial', () => {
      const expectedResult = { ...initialState };
      const action = ManufacturersActions.resetState();
      const result = manufacturersReducer(initialState, action);

      expect(result).toEqual(expectedResult);
    });
  });
});
