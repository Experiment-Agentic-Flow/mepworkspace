import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';
import { TrimbleContentExplorerFacade } from './trimble-content-explorer.facade';
import { trimbleContentExplorerQuery } from './trimble-content-explorer.selectors';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { TrimbleContentListItemCreation } from '../../models/trimble-content-list-item.model';
describe('TrimbleContentExplorerFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore;
  let facade: TrimbleContentExplorerFacade;
  
  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [TrimbleContentExplorerFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
    store = TestBed.inject(MockStore);
    facade = TestBed.inject(TrimbleContentExplorerFacade);
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('extendedData$', () => {
    it('should provide extendedData from state', () => {
      const extendedData = [
        {
          id: '242756',
          topazId: '04757',
          discountMultiplier: 2,
          netPrice: 36,
          customLabor: 1,
        },
      ];
      store.overrideSelector(trimbleContentExplorerQuery.getExtendedData, extendedData);

      const emits = [];
      facade.extendedData$.subscribe((response) => emits.push(response));

      expect(emits[0]).toEqual(extendedData);
    });
  });

  describe('itemSavedSuccess$', () => {
    it('should provide itemSavedSuccess from action', () => {
      const emits = [];

      facade.itemSavedSuccess$.subscribe((emit) => emits.push(emit));

      // Act
      actions$.next(TrimbleContentExplorerActions.itemSavedSuccess());

      // Assert
      expect(emits.length).toEqual(1);
    });
  });

  describe('itemSavedFailure$', () => {
    it('should provide itemSavedFailure from action', () => {
      const emits = [];

      facade.itemSavedFailure$.subscribe((emit) => emits.push(emit));

      // Act
      actions$.next(TrimbleContentExplorerActions.itemSavedFailure({ error: 'error' }));

      // Assert
      expect(emits.length).toEqual(1);
    });
  });

  describe('itemDeletedSuccess$', () => {
    it('should provide itemDeletedSuccess from action', () => {
      const emits = [];

      facade.itemDeletedSuccess$.subscribe((emit) => emits.push(emit));

      // Act
      actions$.next(TrimbleContentExplorerActions.itemDeletedSuccess());

      // Assert
      expect(emits.length).toEqual(1);
    });
  });

  describe('itemDeletedFailure$', () => {
    it('should provide itemDeletedFailure from action', () => {
      const emits = [];

      facade.itemDeletedFailure$.subscribe((emit) => emits.push(emit));

      // Act
      actions$.next(TrimbleContentExplorerActions.itemDeletedFailure({ error: 'error' }));

      // Assert
      expect(emits.length).toEqual(1);
    });
  });

  describe('getExtendedData', () => {
    it('should dispatch the getExtendedData action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      const topazIds = ['1572', '4182'];
      facade.getExtendedData(topazIds);

      expect(dispatchSpy).toHaveBeenCalledWith(TrimbleContentExplorerActions.getExtendedData({ topazIds }));
    });
  });
  
  describe('loadList', () => {
    it('should dispatch the loadList action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.loadList();

      expect(dispatchSpy).toHaveBeenCalledWith(TrimbleContentExplorerActions.loadList());
    });
  });

  describe('updateExtendedDataItem', () => {
    it('should dispatch the updateExtendedDataItem action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      const itemId = '1234';
      const itemProps = { customLabor: 1 };
      facade.updateExtendedDataItem(itemId, itemProps);

      expect(dispatchSpy).toHaveBeenCalledWith(TrimbleContentExplorerActions.updateExtendedDataItem({ itemId, itemProps }));
    });
  });

  describe('createExtendedDataItem', () => {
    it('should dispatch the createExtendedDataItem action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      const item: TrimbleContentListItemCreation = {
        description: 'test',
        itemProps: { customLabor: 1 },
        sourceIdentifier: '1234',
      };
      facade.createExtendedDataItem(item);

      expect(dispatchSpy).toHaveBeenCalledWith(TrimbleContentExplorerActions.createExtendedDataItem({ item }));
    });
  });

  describe('deleteExtendedDataItem', () => {
    it('should dispatch the deleteExtendedDataItem action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      const itemId = '1234';
      facade.deleteExtendedDataItem(itemId);

      expect(dispatchSpy).toHaveBeenCalledWith(TrimbleContentExplorerActions.deleteExtendedDataItem({ itemId }));
    });
  });
});
