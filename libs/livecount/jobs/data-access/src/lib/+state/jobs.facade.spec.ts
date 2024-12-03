import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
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

    store = TestBed.inject(Store) as MockStore<LivecountJobsPartialState>;
    jest.spyOn(store, 'dispatch').mockImplementation();
    jest.spyOn(store, 'select').mockImplementation();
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
    it('should return a copyJobResult', () => {
      (store.select as jest.Mock).mockImplementation((selector) => {
        if (selector === LivecountJobsSelectors.getCopyJobResult) {
          return of({ job: { newId: '1234' } });
        }
        return EMPTY;
      });
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);
      const emits = [];

      livecountJobsFacade.copyJobResult$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual({ job: { newId: '1234' } });
    });
  });

  describe('copyJobError$', () => {
    it('should return the error from copy job', () => {
      (store.select as jest.Mock).mockImplementation((selector) => {
        if (selector === LivecountJobsSelectors.getCopyJobError) {
          return of({ error: 'test error' });
        }
        return EMPTY;
      });

      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);
      const emits = [];

      livecountJobsFacade.copyJobError$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual({ error: 'test error' });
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

  describe('pendingJob$', () => {
    it('should return a pendingJob', () => {
      (store.select as jest.Mock).mockImplementation((selector) => {
        if (selector === LivecountJobsSelectors.getPendingJob) {
          return of({ job: { newId: '1234' } });
        }
        return EMPTY;
      });
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);
      const emits = [];

      livecountJobsFacade.pendingJob$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual({ job: { newId: '1234' } });
    });
  });
});
