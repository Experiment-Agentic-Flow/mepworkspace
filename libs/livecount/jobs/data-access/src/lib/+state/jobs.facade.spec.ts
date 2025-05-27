import { TestBed } from '@angular/core/testing';
import { MemoizedSelector, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, Observable, of } from 'rxjs';
import * as LivecountJobsActions from './jobs.actions';
import { LivecountJobsFacade } from './jobs.facade';
import { LivecountJobsPartialState, initialState } from './jobs.reducer';
import * as LivecountJobsSelectors from './jobs.selectors';

describe('LivecountJobsFacade', () => {
  let store: MockStore<LivecountJobsPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LivecountJobsFacade, provideMockStore({ initialState })],
    });
  });

  function fakeSelector<T>(selector: MemoizedSelector<any, T>, fakeResult: Observable<T>) {
    fakeSelectors([[selector, fakeResult]]);
  }

  function fakeSelectors(selectorAndResultsPair: SelectorAndResultsPair<any>[]) {
    const mockStore = TestBed.inject(Store);
    (mockStore.select as jest.Mock).mockImplementation((_selector) => {
      const item = selectorAndResultsPair.find((x) => x[0] === _selector);
      if (item) {
        return item[1];
      }
      return EMPTY;
    });
  }

  type SelectorAndResultsPair<T> = [selector: MemoizedSelector<any, T>, fakeResult: Observable<T>];

  beforeEach(() => {
    store = TestBed.inject(Store) as MockStore<LivecountJobsPartialState>;
    jest.spyOn(store, 'dispatch').mockImplementation();
    jest.spyOn(store, 'select').mockImplementation();

    // ensure that selectors return an EMPTY observable rather than undefined
    fakeSelectors([]);
  });

  describe('CopyJob', () => {
    it('should dispatch an action to copy a job', () => {
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);

      livecountJobsFacade.copyJob({
        oldJobId: '1234',
        newJobName: 'Test 1',
        copyAnnotations: true,
        copyDrawings: true,
      });

      expect(store.dispatch).toHaveBeenCalledWith(
        LivecountJobsActions.copyJob({
          payload: { oldJobId: '1234', newJobName: 'Test 1', copyAnnotations: true, copyDrawings: true },
        })
      );
    });
  });

  describe('copyJobResult$', () => {
    it('should return a copyJobResult', (done) => {
      fakeSelector(LivecountJobsSelectors.getCopyJobResult, of({ job: { newId: '1234' } }));
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);

      livecountJobsFacade.copyJobResult$.subscribe((result) => {
        expect(result).toEqual({ job: { newId: '1234' } });
        done();
      });
    });
  });

  describe('copyJobError$', () => {
    it('should return the error from copy job', (done) => {
      fakeSelector(LivecountJobsSelectors.getCopyJobError, of({ error: 'test error' }));

      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);

      livecountJobsFacade.copyJobError$.subscribe((result) => {
        expect(result).toEqual({ error: 'test error' });
        done();
      });
    });
  });

  describe('manageJobWithNewProject', () => {
    it('should dispatch an action to copy a job', () => {
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);

      livecountJobsFacade.manageJobWithNewProject({ name: 'Test 1', id: '1', projectId: '1234' } as any);

      expect(store.dispatch).toHaveBeenCalledWith(
        LivecountJobsActions.manageJobWithNewProject({
          pendingJob: { name: 'Test 1', id: '1', projectId: '1234' },
        } as any)
      );
    });
  });

  describe('setIsOnEditJob', () => {
    it('should dispatch an action to set is on edit job', () => {
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);

      livecountJobsFacade.setIsOnEditJob(true);

      expect(store.dispatch).toHaveBeenCalledWith(LivecountJobsActions.setIsOnEditJob({ isOnEditJob: true }));
    });
  });

  describe('pendingJob$', () => {
    it('should return a pendingJob', (done) => {
      fakeSelector(LivecountJobsSelectors.getPendingJobToCreate, of({ id: 'id' }));
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);
      const emits = [];

      livecountJobsFacade.pendingJobToCreate$.subscribe((result) => {
        expect(result).toEqual({ id: 'id' });
        done();
      });
    });
  });

  describe('isOnEditJob$', () => {
    it('should return a pendingJob', (done) => {
      fakeSelector(LivecountJobsSelectors.getIsOnEditJob, of(true));
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);

      livecountJobsFacade.isOnEditJob$.subscribe((result) => {
        expect(result).toEqual(true);
        done();
      });
    });
  });

  describe('isOnEditJob', () => {
    it('should return a pendingJob', () => {
      fakeSelector(LivecountJobsSelectors.getIsOnEditJob, of(true));
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);

      expect(livecountJobsFacade.isOnEditJob()).toEqual(true);
    });
  });
});
