import { using } from 'jasmine-test-cases';
import { Category } from '../models/category';
import { DirectCost } from '../models/direct-cost';
import { Status } from '../models/status';
import { TotalCost } from '../models/total-cost';
import * as DirectCostsActions from './direct-costs.actions';
import { DirectCostsState, initialState, reducer } from './direct-costs.reducer';

describe('DirectCosts Reducer', () => {
  using
    .cases([true, false])
    .it("should open or hide the Direct Costs side panel based on togglePanel action's payload", (payload: boolean) => {
      const action = DirectCostsActions.togglePanel({ opened: payload });
      const result: DirectCostsState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.isPanelOpened).toBe(payload);
    });

  it('should set the hasLoadedDirectCosts to true when loadDirectCostsSuccess action is called', () => {
    const directCosts: DirectCost[] = [
      {
        id: '111',
        status: Status.Approved,
        category: Category.GeneralExpenses,
        description: 'Description of the Direct Cost  1',
        creationDate: new Date('2021-01-25T06:28:18.000Z'),
        approvedDate: new Date('2021-01-25T08:28:18.000Z'),
        quantity: 1,
        cost: 2,
        total: 2,
        contractId: 'contractId1',
      },
      {
        id: '222',
        status: Status.Approved,
        category: Category.GeneralExpenses,
        description: 'Description of the Direct Cost  2',
        creationDate: new Date('2021-01-25T06:28:18.000Z'),
        approvedDate: new Date('2021-01-25T08:28:18.000Z'),
        quantity: 1,
        cost: 2,
        total: 2,
        contractId: 'contractId2',
      },
    ];
    const action = DirectCostsActions.loadDirectCostsSuccess({ payload: directCosts });
    const result: DirectCostsState = reducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.directCostsList).toEqual(directCosts);
    expect(result.hasLoadedDirectCosts).toBe(true);
  });

  it('should set the hasLoadedDirectCosts to false when loadDirectCostsFailure action is called', () => {
    const action = DirectCostsActions.loadDirectCostsFailure();
    const result: DirectCostsState = reducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.directCostsList).toEqual([]);
    expect(result.hasLoadedDirectCosts).toBe(false);
  });

  it('should update the directCostsList with new directCost when saveDirectCostSuccess action is called', () => {
    const directCost: DirectCost = {
      id: '111',
      status: Status.Approved,
      category: Category.GeneralExpenses,
      description: 'Description of the Direct Cost  1',
      creationDate: new Date('2021-01-25T06:28:18.000Z'),
      approvedDate: new Date('2021-01-25T08:28:18.000Z'),
      quantity: 1,
      cost: 2,
      total: 2,
      contractId: 'contractId1',
    };
    const action = DirectCostsActions.saveDirectCostSuccess({ payload: directCost });
    const result: DirectCostsState = reducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.directCostsList).toEqual([directCost, ...initialState.directCostsList]);
  });

  it('should update the totalCost with new total when calculateTotalCostSuccess action is called', () => {
    const totalCost: TotalCost = {
      total: 10,
    };
    const action = DirectCostsActions.calculateTotalCostSuccess({payload: totalCost});
    const result: DirectCostsState = reducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.totalCost).toEqual(totalCost);
  });

  it('should reset the totalCost when resetTotalCost action is called', () => {
    const totalCost: TotalCost = {
      total: null,
    };
    const action = DirectCostsActions.resetTotalCost();
    const result: DirectCostsState = reducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.totalCost).toEqual(totalCost);
  });
  
  it('should return the previous state', () => {
    const action = {} as any;
    const result = reducer(undefined, action);

    expect(result).toBe(initialState);
  });
});
