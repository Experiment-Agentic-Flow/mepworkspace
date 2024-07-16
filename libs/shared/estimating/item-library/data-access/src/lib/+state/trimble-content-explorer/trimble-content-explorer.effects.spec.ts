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

describe('TrimbleContentExplorerEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [
        TrimbleContentExplorerEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: TrimbleContentExplorerService, useFactory: () => MockService(TrimbleContentExplorerService) },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('getExtendedData$', () => {
    it('should dispatch an action to getExtendedDataSuccess when loading custom data is successful', () => {
      const serviceStub = TestBed.inject(TrimbleContentExplorerService);
      const subject = TestBed.inject(TrimbleContentExplorerEffects);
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
      const serviceSpy = jest
        .spyOn(serviceStub, 'getExtendedData')
        .mockReturnValue(trimbleContentExplorerServiceResponse);
      actions$ = hot('-a', {
        a: TrimbleContentExplorerActions.getExtendedData({
          topazIds: mockTopazIds,
        }),
      }) as any;

      expect(subject.getExtendedData$).toBeObservable(
        hot('-a', {
          a: TrimbleContentExplorerActions.getExtendedDataSuccess({
            extendedData: mockServiceResponse,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to getExtendedDataFailure when there has been error loading custom data', () => {
      const serviceStub = TestBed.inject(TrimbleContentExplorerService);
      const subject = TestBed.inject(TrimbleContentExplorerEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });
      const mockTopazIds = ['8428', '41516', '41648'];

      const listResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'getExtendedData').mockReturnValue(listResponse);
      actions$ = hot('-a', {
        a: TrimbleContentExplorerActions.getExtendedData({
          topazIds: mockTopazIds,
        }),
      }) as any;

      expect(subject.getExtendedData$).toBeObservable(
        hot('-a', { a: TrimbleContentExplorerActions.getExtendedDataFailure({ error: errorResponse }) })
      );
    });
  });
});
