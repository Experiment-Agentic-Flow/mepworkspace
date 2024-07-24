import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { ReplaySubject } from 'rxjs';
import { TrimbleContentExplorerService } from '../../service/trimble-content-explorer-service/trimble-content-explorer.service';
import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';
import { TrimbleContentExplorerEffects } from './trimble-content-explorer.effects';
import { getListId } from './trimble-content-explorer.selectors';
import { TrimbleContentListItem } from '../../models/trimble-content-list-item.model';

describe('TrimbleContentExplorerEffects', () => {
  let actions$: ReplaySubject<any>;
  let service: TrimbleContentExplorerService;
  let effects: TrimbleContentExplorerEffects;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [
        TrimbleContentExplorerEffects,
        provideMockActions(() => actions$),
        provideMockStore({
          initialState: { listId: '21757' },
          selectors: [{ selector: getListId, value: '21757' }],
        }),
        { provide: TrimbleContentExplorerService, useFactory: () => MockService(TrimbleContentExplorerService) },
      ],
    });

    service = TestBed.inject(TrimbleContentExplorerService);
    effects = TestBed.inject(TrimbleContentExplorerEffects);
  });

  describe('getExtendedData$', () => {
    it('should dispatch an action to getExtendedDataSuccess when loading custom data is successful', () => {
      const mockTopazIds = ['8428', '41516', '41648'];
      const mockServiceResponse = [
        {
          id: '21757',
          topazId: '32742',
          discountMultiplier: 20,
          netPrice: 75,
          customLabor: 6,
        },
        {
          id: '242756',
          topazId: '04757',
          discountMultiplier: 2,
          netPrice: 36,
          customLabor: 1,
        },
      ];

      const trimbleContentExplorerServiceResponse = cold('a', { a: mockServiceResponse });
      const serviceSpy = jest.spyOn(service, 'getExtendedData').mockReturnValue(trimbleContentExplorerServiceResponse);
      actions$ = hot('-a', {
        a: TrimbleContentExplorerActions.getExtendedData({
          topazIds: mockTopazIds,
        }),
      }) as any;

      expect(effects.getExtendedData$).toBeObservable(
        hot('-a', {
          a: TrimbleContentExplorerActions.getExtendedDataSuccess({
            extendedData: mockServiceResponse,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to getExtendedDataFailure when there has been error loading custom data', () => {
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });
      const mockTopazIds = ['8428', '41516', '41648'];

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(service, 'getExtendedData').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: TrimbleContentExplorerActions.getExtendedData({
          topazIds: mockTopazIds,
        }),
      }) as any;

      expect(effects.getExtendedData$).toBeObservable(
        hot('-a', { a: TrimbleContentExplorerActions.getExtendedDataFailure({ error: errorResponse }) })
      );
    });
  });

  describe('loadList$', () => {
    it('should dispatch loadListSuccess action if the content list was successfully returned', () => {
      const mockServiceResponse = {
        id: '21757',
      };

      const trimbleContentExplorerServiceResponse = cold('a', { a: mockServiceResponse });
      const serviceSpy = jest.spyOn(service, 'getList').mockReturnValue(trimbleContentExplorerServiceResponse);
      actions$ = hot('-a', {
        a: TrimbleContentExplorerActions.loadList(),
      }) as any;

      expect(effects.loadList$).toBeObservable(
        hot('-a', {
          a: TrimbleContentExplorerActions.loadListSuccess({
            ListId: mockServiceResponse.id,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch loadListFailure action when there has been error loading the content list', () => {
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(service, 'getList').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: TrimbleContentExplorerActions.loadList(),
      }) as any;

      expect(effects.loadList$).toBeObservable(
        hot('-a', { a: TrimbleContentExplorerActions.loadListFailure({ error: errorResponse }) })
      );
    });

    it('should dispatch createListSuccess action when no content list was retrieved on get and a new list was successfully created', () => {
      const mockServiceResponse = {
        id: '21757',
      };

      const trimbleContentExplorerServiceGetResponse = cold('a', { a: undefined });
      const trimbleContentExplorerServiceCreateResponse = cold('a', { a: mockServiceResponse });
      const serviceGetSpy = jest.spyOn(service, 'getList').mockReturnValue(trimbleContentExplorerServiceGetResponse);
      const serviceCreateSpy = jest
        .spyOn(service, 'createList')
        .mockReturnValue(trimbleContentExplorerServiceCreateResponse);
      actions$ = hot('-a', {
        a: TrimbleContentExplorerActions.loadList(),
      }) as any;

      expect(effects.loadList$).toBeObservable(
        hot('-a', {
          a: TrimbleContentExplorerActions.createListSuccess({
            ListId: mockServiceResponse.id,
          }),
        })
      );
      expect(serviceGetSpy).toHaveBeenCalled();
      expect(serviceCreateSpy).toHaveBeenCalled();
    });

    it('should dispatch createListFailure action when no content list was retrieved on get and there has been an error when creating the list', () => {
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const trimbleContentExplorerServiceGetResponse = cold('a', { a: undefined });
      jest.spyOn(service, 'getList').mockReturnValue(trimbleContentExplorerServiceGetResponse);

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(service, 'createList').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: TrimbleContentExplorerActions.loadList(),
      }) as any;

      expect(effects.loadList$).toBeObservable(
        hot('-a', { a: TrimbleContentExplorerActions.createListFailure({ error: errorResponse }) })
      );
    });
  });

  describe('updateExtendedDataItem$', () => {
    it('should dispatch updateExtendedDataItemSuccess action when the extended data item was successfully updated', () => {
      const store = TestBed.inject(MockStore);
      hot('-a', { a: store.select(getListId) });
      const trimbleContentExplorerServiceResponse = cold('a', { a: {} });
      const serviceSpy = jest.spyOn(service, 'updateItem').mockReturnValue(trimbleContentExplorerServiceResponse);
      actions$ = hot('-a', {
        a: TrimbleContentExplorerActions.updateExtendedDataItem({ itemId: '21757', itemProps: { customLabor: 6 } }),
      }) as any;

      expect(effects.updateExtendedDataItem$).toBeObservable(
        hot('-a', {
          a: TrimbleContentExplorerActions.updateExtendedDataItemSuccess({
            id: '21757',
            itemProps: { customLabor: 6 },
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch updateExtendedDataItemFailure action if there has been an error when updating the extended data item', () => {
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });
      const store = TestBed.inject(MockStore);
      hot('-a', { a: store.select(getListId) });

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(service, 'updateItem').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: TrimbleContentExplorerActions.updateExtendedDataItem({ itemId: '21757', itemProps: { customLabor: 6 } }),
      }) as any;

      expect(effects.updateExtendedDataItem$).toBeObservable(
        hot('-a', { a: TrimbleContentExplorerActions.updateExtendedDataItemFailure({ error: errorResponse }) })
      );
    });
  });

  describe('createExtendedDataItem$', () => {
    it('should dispatch createExtendedDataItemSuccess action when the extended data item was successfully created', () => {
      const store = TestBed.inject(MockStore);
      hot('-a', { a: store.select(getListId) });
      const trimbleContentListItem = {
        description: 'test',
        itemProps: { customLabor: 1 },
        sourceIdentifier: '1234',
      } as TrimbleContentListItem;
      const trimbleContentExplorerServiceResponse = cold('a', { a: trimbleContentListItem });
      const serviceSpy = jest.spyOn(service, 'createItem').mockReturnValue(trimbleContentExplorerServiceResponse);
      actions$ = hot('-a', {
        a: TrimbleContentExplorerActions.createExtendedDataItem({
          item: { description: 'test', itemProps: { customLabor: 1 }, sourceIdentifier: '1234' },
        }),
      }) as any;

      expect(effects.createExtendedDataItem$).toBeObservable(
        hot('-a', {
          a: TrimbleContentExplorerActions.createExtendedDataItemSuccess({ item: trimbleContentListItem }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch createExtendedDataItemFailure action if there has been an error when creating the extended data item', () => {
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });
      const store = TestBed.inject(MockStore);
      hot('-a', { a: store.select(getListId) });

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(service, 'createItem').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: TrimbleContentExplorerActions.createExtendedDataItem({
          item: { description: 'test', itemProps: { customLabor: 1 }, sourceIdentifier: '1234' },
        }),
      }) as any;

      expect(effects.createExtendedDataItem$).toBeObservable(
        hot('-a', { a: TrimbleContentExplorerActions.createExtendedDataItemFailure(errorResponse) })
      );
    });
  });

  describe('deleteExtendedDataItem$', () => {
    it('should dispatch deleteExtendedDataItemSuccess action when the extended data item was successfully deleted', () => {
      const store = TestBed.inject(MockStore);
      hot('-a', { a: store.select(getListId) });
      const trimbleContentExplorerServiceResponse = cold('a', { a: {} });
      const serviceSpy = jest.spyOn(service, 'deleteItem').mockReturnValue(trimbleContentExplorerServiceResponse);
      actions$ = hot('-a', {
        a: TrimbleContentExplorerActions.deleteExtendedDataItem({ itemId: '21757' }),
      }) as any;

      expect(effects.deleteExtendedDataItem$).toBeObservable(
        hot('-a', {
          a: TrimbleContentExplorerActions.deleteExtendedDataItemSuccess({ itemId: '21757' }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch deleteExtendedDataItemFailure action if there has been an error when deleting the extended data', () => {
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });
      const store = TestBed.inject(MockStore);
      hot('-a', { a: store.select(getListId) });

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(service, 'deleteItem').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: TrimbleContentExplorerActions.deleteExtendedDataItem({ itemId: '21757' }),
      }) as any;

      expect(effects.deleteExtendedDataItem$).toBeObservable(
        hot('-a', { a: TrimbleContentExplorerActions.deleteExtendedDataItemFailure(errorResponse) })
      );
    });
  });
});
