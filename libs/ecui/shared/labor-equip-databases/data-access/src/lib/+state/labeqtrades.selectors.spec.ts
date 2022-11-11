import { LabEqTradesState } from './labeqtrades.reducer';
import { LabEqTradesQuery } from './labeqtrades.selectors';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';

//TODO: Implementation in progress - Remove skip (x)describe when it has ready
describe('LabEqTrades Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getLabEqTradesId = it => it['id'];
  const UPDATEDERROR_MSG = 'No Updated Error';

  let storeState;

  beforeEach(() => {
    const createLabEqTrade = (
      id: string,
      databaseId: string,
      code: string = '',
      name: string = '',
      isDeleted: boolean = false,
      lastModified: Date = new Date()
    ): LabEqTradeDto => ({
      id,
      databaseId: databaseId,
      code,
      name,
      isDeleted,
      lastModified
    });

    storeState = {
      labeqtrade: {
        list: [
          createLabEqTrade(
            '1',
            '1',
            'PRODUCT-AAA',
            'PRODUCT-AAA1'
          ),
          createLabEqTrade(
            '2',
            '1',
            'PRODUCT-BBB',
            'PRODUCT-BBB1'
          ),
          createLabEqTrade(
            '3',
            '1',
            'PRODUCT-CCC',
            'PRODUCT-CCC1'
          )
        ],
        selectedId: '1',
        error: ERROR_MSG,
        loaded: true,
        created: undefined,
        createdId: undefined,
        duplicatedId: undefined,
        deletedLabEqTradeId: undefined,
        restoredLabEqId: undefined,
        updatedError: undefined
      }
    };    
  });

  it('getAllLabEqTrades() should return the list of LabEqTrades', () => {
    const results = LabEqTradesQuery.getAllLabEqTrades(storeState);
    const selId = getLabEqTradesId(results[1]);

    expect(results.length).toBe(3);
    expect(selId).toBe('2');
  });

  it("getLoaded() should return the current 'loaded' status", () => {
    const result = LabEqTradesQuery.getLoaded(storeState);

    expect(result).toBe(true);
  });

  it("getError() should return the current 'error' storeState", () => {
    const result = LabEqTradesQuery.getError(storeState);

    expect(result).toBe(ERROR_MSG);
  });

  it("getUpdatedError() should return the current 'updatederror' storeState", () => {
    let result = LabEqTradesQuery.getUpdatedError(storeState);
    expect(result).toBeUndefined();
    const LabEqTrade = new LabEqTradeDto();
    storeState = {
      labeqtrade: {
        ...storeState.labeqtrade,
        updatedError: { LabEqTrade: LabEqTrade, error: 'error' }
      }
    };

    result = LabEqTradesQuery.getUpdatedError(storeState);
    expect(result.error).toBe('error');
    expect(result.LabEqTrade).toBe(LabEqTrade);
  });

  it("getCreated() should return the current 'created' status", () => {
    let result = LabEqTradesQuery.getCreated(storeState);
    expect(result).toBeUndefined();
    storeState = {
      labeqtrade: {
        ...storeState.labeqtrade,
        created: storeState.labeqtrade.list[0]
      }
    };
    result = LabEqTradesQuery.getCreated(storeState);
    expect(result.id).toBe('1');
  });

  it('getDuplicateLabEqTradeID() should return the current duplicate status', () => {
    let result = LabEqTradesQuery.getDuplicatedLabEqTradeId(storeState);
    expect(result).toBeUndefined();
    storeState = {
      labeqtrade: {
        ...storeState.labeqtrade,
        duplicatedId: storeState.labeqtrade.list[1].id
      }
    };
    result = LabEqTradesQuery.getDuplicatedLabEqTradeId(storeState);
    expect(result).toBe('2');
  });

  it("getCreatedId() should return the current 'createdId' storeState", () => {
    let result = LabEqTradesQuery.getCreatedId(storeState);
    expect(result).toBeUndefined();
    storeState = {
      labeqtrade: {
        ...storeState.labeqtrade,
        createdId: storeState.labeqtrade.list[1].id
      }
    };
    result = LabEqTradesQuery.getCreatedId(storeState);
    expect(result).toBe('2');
  });

  it("getDeletedLabEqTrade() should return the current 'deletedLabEqTradeId' storeState", () => {
    let result = LabEqTradesQuery.getDeletedLabEqTrade(storeState);
    expect(result).toBeUndefined();
    storeState = {
      labeqtrade: {
        ...storeState.labeqtrade,
        deletedLabEqTradeId: storeState.labeqtrade.list[1].id
      }
    };
    result = LabEqTradesQuery.getDeletedLabEqTrade(storeState);
    expect(result).toBe('2');
  });

  it("getRestoredLabEqTrade() should return the current 'RestoredLabEqTradeId' storeState", () => {
    let result = LabEqTradesQuery.getRestoredLabEqTradeId(storeState);
    expect(result).toBeUndefined();
    storeState = {
      labeqtrade: {
        ...storeState.labeqtrade,
        restoredLabEqTradeId: storeState.labeqtrade.list[1].id
      }
    };
    result = LabEqTradesQuery.getRestoredLabEqTradeId(storeState);
    expect(result).toBe('2');
  });
});
