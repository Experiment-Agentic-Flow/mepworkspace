import {
  LabEqTradesLoaded,
  LabEqTradeUpdated,
  LabEqTradeCreated,
  LabEqTradeDuplicated,
  LabEqTradeDeleted,
  LabEqTradeHardDeleted,
  LabEqTradeRestored,
  ClearRestoredLabEqTrade,
  ClearDeletedLabEqTrade,
  ClearLabEqTradeUpdateError,
  ClearCreatedLabEqTrade,
  ClearDuplicatedLabEqTrade,
  ClearLabEqTrade,
  LabEqTradeUpdateError
} from './labeqtrades.actions';
import { LabEqTradesState, initialLabEqTradesState, LabEqTradesReducer } from './labeqtrades.reducer';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { HttpErrorResponse } from '@angular/common/http';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';

//TODO: Implementation in progress - Remove skip (x)describe when it has ready
describe('LabEqTrades Reducer', () => {
  const getLabEqTradesId = it => it['id'];
  let createLabEqTrade;

  beforeEach(() => {
    createLabEqTrade = (
      id: string,
      databaseId: string,
      code: string = '',
      name: string = '',
      isDeleted: boolean = false,
      lastModified: Date = new Date()
    ): LabEqTradeDto => ({
      id,
      databaseId,
      code,
      name,
      isDeleted,
      lastModified
    });
  });

  describe('valid LabEqTrades actions ', () => {
    it('should return set the list of known LabEqTrades', () => {
      const labeqTrades = [createLabEqTrade('PRODUCT-AAA'), createLabEqTrade('PRODUCT-zzz')];
      const action = new LabEqTradesLoaded(labeqTrades);
      const result: LabEqTradesState = LabEqTradesReducer(initialLabEqTradesState, action);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);

      const loadActionn = new ClearLabEqTrade();
      const loadResultt: LabEqTradesState = LabEqTradesReducer(result, loadActionn);

      expect(loadResultt).toEqual(initialLabEqTradesState);
    });

    it('should create LabEqTrade', () => {
      const LabEqTrade = createLabEqTrade('PRODUCT-AAA');
      const action = new LabEqTradeCreated(LabEqTrade);
      const result: LabEqTradesState = LabEqTradesReducer(initialLabEqTradesState, action);

      expect(result.list.length).toBe(1);
      expect(result.created.id).toBe(LabEqTrade.id);
      expect(result.createdId).toBe(LabEqTrade.id);

      const loadActionn = new ClearCreatedLabEqTrade();
      const loadResultt: LabEqTradesState = LabEqTradesReducer(result, loadActionn);

      expect(loadResultt.created).toBeUndefined();
      expect(loadResultt.createdId).toBeUndefined();
    });

    it('should duplicate LabEqTrade', () => {
      const LabEqTrade = createLabEqTrade('PRODUCT-AAA');
      const action = new LabEqTradeDuplicated(LabEqTrade);
      const result: LabEqTradesState = LabEqTradesReducer(initialLabEqTradesState, action);

      expect(result.list.length).toBe(1);
      expect(result.duplicatedId).toBe(LabEqTrade.id);

      const loadActionn = new ClearDuplicatedLabEqTrade();
      const loadResultt: LabEqTradesState = LabEqTradesReducer(result, loadActionn);

      expect(loadResultt.duplicatedId).toBe(undefined);
    });

    it('should delete LabEqTrade', () => {
      const LabEqTrades = [createLabEqTrade('PRODUCT-AAA')];
      const loadAction = new LabEqTradesLoaded(LabEqTrades);
      const loadResult: LabEqTradesState = LabEqTradesReducer(initialLabEqTradesState, loadAction);
      const deleteId: string = getLabEqTradesId(loadResult.list[0]);
      expect(deleteId).toBe('PRODUCT-AAA');

      const action = new LabEqTradeDeleted(deleteId);
      const result: LabEqTradesState = LabEqTradesReducer(loadResult, action);

      expect(result.list.length).toBe(1);
      expect(result.list[0].isDeleted).toBeTruthy();

      const loadActionn = new ClearDeletedLabEqTrade();
      const loadResultt: LabEqTradesState = LabEqTradesReducer(result, loadActionn);

      expect(loadResultt.deletedLabEqTradeId).toBeUndefined();
    });

    it('should update LabEqTrade', () => {
      const LabEqTrades: LabEqTradeDto[] = [createLabEqTrade('PRODUCT-AAA', 'PRODUCT-AAA'), createLabEqTrade('PRODUCT-ZZZ')];
      const loadAction = new LabEqTradesLoaded(LabEqTrades);
      const loadResult: LabEqTradesState = LabEqTradesReducer(initialLabEqTradesState, loadAction);
      const LabEqTrade = LabEqTrades[0];
      LabEqTrade.name = 'PRODUCT-AA';
      const action = new LabEqTradeUpdated(LabEqTrade);
      const result: LabEqTradesState = LabEqTradesReducer(loadResult, action);
      expect(result.list[0].name).toBe('PRODUCT-AA')

      const LabEqTradeEditErrorAction = new LabEqTradeUpdateError({ id: LabEqTrade.id, error: { error: 'Updated Error' } as HttpErrorResponse });
      const LabEqTradeEditErrorResult: LabEqTradesState = LabEqTradesReducer(result, LabEqTradeEditErrorAction);
      expect(LabEqTradeEditErrorResult.updatedError).toEqual({ LabEqTrade: LabEqTrade, error: 'Updated Error' })


      const loadActionn = new ClearLabEqTradeUpdateError();
      const loadResultt: LabEqTradesState = LabEqTradesReducer(LabEqTradeEditErrorResult, loadActionn);
      expect(loadResultt.updatedError).toBeUndefined();
    });

    it('should restore LabEqTrade', () => {
      const LabEqTrades = [createLabEqTrade('PRODUCT-AAA')];
      const loadAction = new LabEqTradesLoaded(LabEqTrades);
      const loadResult: LabEqTradesState = LabEqTradesReducer(initialLabEqTradesState, loadAction);

      const deleteAction = new LabEqTradeDeleted('PRODUCT-AAA');
      const deleteResult: LabEqTradesState = LabEqTradesReducer(loadResult, deleteAction);
      expect(deleteResult.list[0].isDeleted).toBeTruthy();

      const restoreId: string = getLabEqTradesId(loadResult.list[0]);
      expect(restoreId).toBe('PRODUCT-AAA');
      const action = new LabEqTradeRestored(loadResult.list[0]);
      const result: LabEqTradesState = LabEqTradesReducer(deleteResult, action);

      expect(result.list.length).toBe(1);
      expect(result.list[0].isDeleted).toBeFalsy();

      const loadActionn = new ClearRestoredLabEqTrade();
      const loadResultt: LabEqTradesState = LabEqTradesReducer(result, loadActionn);

      expect(loadResultt.restoredLabEqTradeId).toBe(undefined);
    });

    it('should do harddelete', () => {
      const LabEqTrades = [createLabEqTrade('PRODUCT-AAA'), createLabEqTrade('PRODUCT-BBB')];
      const loadAction = new LabEqTradesLoaded(LabEqTrades);
      const loadResult: LabEqTradesState = LabEqTradesReducer(initialLabEqTradesState, loadAction);
      const deleteId: string = getLabEqTradesId(loadResult.list[0]);

      expect(loadResult.loaded).toBe(true);
      expect(loadResult.list.length).toBe(2);
      expect(deleteId).toBe('PRODUCT-AAA');

      const action = new LabEqTradeHardDeleted(deleteId);
      const result: LabEqTradesState = LabEqTradesReducer(loadResult, action);

      expect(result.list.length).toBe(1);

      const actionn = new LabEqTradeHardDeleted(deleteId);
      const resultt: LabEqTradesState = LabEqTradesReducer(result, actionn);

      expect(resultt.list.length).toBe(1);
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = LabEqTradesReducer(undefined, action);

      expect(result).toBe(initialLabEqTradesState);
    });
  });
});
