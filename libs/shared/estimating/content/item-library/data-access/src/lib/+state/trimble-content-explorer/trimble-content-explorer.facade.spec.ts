import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { TrimbleContentListItem, TrimbleContentListItemCreation } from '../../models/trimble-content-list-item.model';
import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';
import { TrimbleContentExplorerFacade } from './trimble-content-explorer.facade';
import { trimbleContentExplorerQuery } from './trimble-content-explorer.selectors';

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
          itemProps: { netPrice: 4, customLabor: 1, discountMultiplier: 1 },
        },
      ] as TrimbleContentListItem[];
      store.overrideSelector(trimbleContentExplorerQuery.getExtendedData, extendedData);

      const emits = [];
      facade.extendedData$.subscribe((response) => emits.push(response));

      expect(emits[0]).toEqual(extendedData);
    });
  });

  describe('createExtendedDataItemSuccess$', () => {
    it('should provide createExtendedDataItemSuccess from action', () => {
      const emits = [];
      const trimbleContentListItem = {
        id: '242756',
        itemProps: { netPrice: 4, customLabor: 1, discountMultiplier: 1 },
      } as TrimbleContentListItem;

      facade.createExtendedDataItemSuccess$.subscribe((emit) => emits.push(emit));

      // Act
      actions$.next(TrimbleContentExplorerActions.createExtendedDataItemSuccess({ item: trimbleContentListItem }));

      // Assert
      expect(emits.length).toEqual(1);
      expect(emits[0].type).toEqual('[Trimble Content Explorer] Create Extended Data Item Success');
    });
  });

  describe('createExtendedDataItemFailure$', () => {
    it('should provide createExtendedDataItemFailure from action', () => {
      const emits = [];

      facade.createExtendedDataItemFailure$.subscribe((emit) => emits.push(emit));

      // Act
      actions$.next(TrimbleContentExplorerActions.createExtendedDataItemFailure());

      // Assert
      expect(emits.length).toEqual(1);
      expect(emits[0].type).toEqual('[Trimble Content Explorer] Create Extended Data Item Failure');
    });
  });

  describe('updateExtendedDataItemSuccess$', () => {
    it('should provide updateExtendedDataItemSuccess from action', () => {
      const emits = [];

      facade.updateExtendedDataItemSuccess$.subscribe((emit) => emits.push(emit));

      // Act
      actions$.next(
        TrimbleContentExplorerActions.updateExtendedDataItemSuccess({
          id: '242756',
          itemProps: { netPrice: 4, customLabor: 1, discountMultiplier: 1 },
        })
      );

      // Assert
      expect(emits.length).toEqual(1);
      expect(emits[0].type).toEqual('[Trimble Content Explorer] Update Extended Data Item Success');
    });
  });

  describe('updateExtendedDataItemFailure$', () => {
    it('should provide updateExtendedDataItemFailure from action', () => {
      const emits = [];

      facade.updateExtendedDataItemFailure$.subscribe((emit) => emits.push(emit));

      // Act
      actions$.next(TrimbleContentExplorerActions.updateExtendedDataItemFailure());

      // Assert
      expect(emits.length).toEqual(1);
      expect(emits[0].type).toEqual('[Trimble Content Explorer] Update Extended Data Item Failure');
    });
  });

  describe('deleteExtendedDataItemSuccess$', () => {
    it('should provide deleteExtendedDataItemSuccess from action', () => {
      const emits = [];

      facade.deleteExtendedDataItemSuccess$.subscribe((emit) => emits.push(emit));

      // Act
      actions$.next(TrimbleContentExplorerActions.deleteExtendedDataItemSuccess({ itemId: '242756' }));

      // Assert
      expect(emits.length).toEqual(1);
      expect(emits[0].type).toEqual('[Trimble Content Explorer] Delete Extended Data Item Success');
    });
  });

  describe('deleteExtendedDataItemFailure$', () => {
    it('should provide deleteExtendedDataItemFailure from action', () => {
      const emits = [];

      facade.deleteExtendedDataItemFailure$.subscribe((emit) => emits.push(emit));

      // Act
      actions$.next(TrimbleContentExplorerActions.deleteExtendedDataItemFailure());

      // Assert
      expect(emits.length).toEqual(1);
      expect(emits[0].type).toEqual('[Trimble Content Explorer] Delete Extended Data Item Failure');
    });
  });

  describe('getExtendedDataFailure$', () => {
    it('should provide getExtendedDataFailure from action', () => {
      const emits = [];

      facade.getExtendedDataFailure$.subscribe((emit) => emits.push(emit));

      // Act
      actions$.next(TrimbleContentExplorerActions.getExtendedDataFailure({ error: 'Failure' }));

      // Assert
      expect(emits.length).toEqual(1);
      expect(emits[0].type).toEqual('[Trimble Content Explorer] Get Extended Data Failure');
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
      const updatedItemProps = { netPrice: 123 };
      const deletedItemProps = { discountMultiplier: 2 };
      facade.updateExtendedDataItem(itemId, updatedItemProps, deletedItemProps);

      expect(dispatchSpy).toHaveBeenCalledWith(
        TrimbleContentExplorerActions.updateExtendedDataItem({ itemId, updatedItemProps, deletedItemProps })
      );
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

  describe('extendedDataLoadedSuccessfully$', () => {
    it('should provide extendedDataLoadedSuccessfully value from state', () => {
      const extendedDataLoadedSuccessfully = true;

      store.overrideSelector(
        trimbleContentExplorerQuery.getExtendedDataLoadedSuccessfully,
        extendedDataLoadedSuccessfully
      );

      facade.extendedDataLoadedSuccessfully$.subscribe((value) => {
        expect(value).toEqual(extendedDataLoadedSuccessfully);
      });
    });
  });

  describe('resetLoadedExtendedDataSuccessfully', () => {
    it('should dispatch resetLoadedExtendedDataSuccessfully action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.resetLoadedExtendedDataSuccessfully();

      expect(dispatchSpy).toHaveBeenCalledWith(TrimbleContentExplorerActions.resetLoadedExtendedDataSuccessfully());
    });
  });
});
