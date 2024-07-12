import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';
import { TrimbleContentExplorerFacade } from './trimble-content-explorer.facade';
import { trimbleContentExpolorerQuery } from './trimble-content-explorer.selectors';
describe('TrimbleContentExplorerFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TrimbleContentExplorerFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('extendedData$', () => {
    it('should provide extendedData from state', () => {
      const store = TestBed.inject(MockStore);
      const extendedData = [
        {
          id: '242756',
          topazId: '04757',
          discountMultiplier: 2,
          netPrice: 36,
          customLabor: 1,
        },
      ];
      store.overrideSelector(trimbleContentExpolorerQuery.getExtendedData, extendedData);

      const subject = TestBed.inject(TrimbleContentExplorerFacade);
      const emits = [];
      subject.extendedData$.subscribe((response) => emits.push(response));

      expect(emits[0]).toEqual(extendedData);
    });
  });

  describe('getExtendedData', () => {
    it('should dispatch the getExtendedData action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const topazIds = ['1572', '4182'];
      const subject = TestBed.inject(TrimbleContentExplorerFacade);
      subject.getExtendedData(topazIds);

      expect(dispatchSpy).toHaveBeenCalledWith(TrimbleContentExplorerActions.getExtendedData({ topazIds }));
    });
  });
});
