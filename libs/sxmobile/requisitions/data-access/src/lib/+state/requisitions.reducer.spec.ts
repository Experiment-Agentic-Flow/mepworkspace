import { Action } from '@ngrx/store';

import * as RequisitionsActions from './requisitions.actions';
import { initialState, requisitionsReducer } from './requisitions.reducer';
import { mockRequisitions } from '../assets/constants/mock-requisition-items.const';
import { Paginated, RequisitionDetails } from '@hcworkspace/sxmobile/requisitions/model';

describe('Requisitions Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const result = requisitionsReducer(
      {
        requisitions: {
          items: [],
          itemCount: null,
          totalPages: null,
          totalItems: null,
          pageNumber: null,
          pageSize: null,
        },
      },
      action
    );

    expect(result).toStrictEqual(initialState);
  });

  describe('loadRequisitionsSuccess', () => {
    it('should return success action after getting requisitions', () => {
      const mockedRequisitions = {
        items: [...mockRequisitions],
        itemCount: 3,
        totalPages: 0,
        totalItems: 3,
        pageNumber: 1,
        pageSize: 25,
      } as Paginated<RequisitionDetails>;

      const action = RequisitionsActions.loadRequisitionsSuccess({
        requisitions: mockedRequisitions,
      });

      const state = requisitionsReducer({ ...initialState, requisitions: { ...mockedRequisitions } }, action);

      expect(state.requisitions).toEqual(mockedRequisitions);
    });

    it('should set an empty items array if requisitions items are undefined', () => {
      const mockedRequisitions = {
        items: undefined,
        itemCount: 0,
        totalPages: 0,
        totalItems: 0,
        pageNumber: 1,
        pageSize: 25,
      } as Paginated<RequisitionDetails>;

      const action = RequisitionsActions.loadRequisitionsSuccess({
        requisitions: mockedRequisitions,
      });

      const expectedRequisitions = {
        ...mockedRequisitions,
        items: [],
      };

      const state = requisitionsReducer(initialState, action);

      expect(state.requisitions).toEqual(expectedRequisitions);
    });
  });
});
