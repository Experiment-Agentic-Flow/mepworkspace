import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { updateCustomerForDrawingsOfEstimate } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, EstimateWithCustomerId, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { MemoizedSelector, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { PendingJobOperation } from '../models/pending-job-operation';
import { LivecountJobsActions } from './jobs.actions';
import { JobPatch, LivecountJobsFacade } from './jobs.facade';
import { LivecountJobsPartialState, initialState } from './jobs.reducer';
import * as LivecountJobsSelectors from './jobs.selectors';

describe('LivecountJobsFacade', () => {
  let store: MockStore<LivecountJobsPartialState>;
  let customerApi: CustomerApi;
  let estimatesApi: EstimatesApi;

  beforeEach(() => {
    customerApi = MockService(CustomerApi, {
      customerSelected: signal(false),
    });

    estimatesApi = MockService(EstimatesApi, {
      clearSelectedSubJob: jest.fn(),
      selectedEstimate: signal(undefined),
      selectSubJob: jest.fn(),
      selectEstimate: jest.fn(),
      updateSelectedEstimate: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        LivecountJobsFacade,
        provideMockStore({ initialState }),
        { provide: CustomerApi, useValue: customerApi },
        { provide: EstimatesApi, useValue: estimatesApi },
      ],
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

  describe('setPendingJobToSelect', () => {
    it('should set the pending job to select and set or clear sub-job', () => {
      const subject = TestBed.inject(LivecountJobsFacade);
      jest.spyOn(subject, 'setOrClearSubJob').mockImplementation();

      subject.setPendingJobToSelect({ id: 'job-id' } as EstimateWithCustomerId, 'sub-job-id', 'Sub Job Name');

      expect(subject.pendingJobToSelect()).toEqual({ id: 'job-id' } as EstimateWithCustomerId);
      expect(subject.setOrClearSubJob).toHaveBeenCalledWith('job-id', 'sub-job-id', 'Sub Job Name');
    });
  });

  describe('setOrClearSubJob', () => {
    it('if subJobId is provided, it should select the sub-job and patch the job', () => {
      const subject = TestBed.inject(LivecountJobsFacade);
      jest.spyOn(subject, 'patchJobById').mockImplementation();

      subject.setOrClearSubJob('job-id', undefined, undefined);

      expect(estimatesApi.selectSubJob).not.toHaveBeenCalled();
      expect(subject.patchJobById).not.toHaveBeenCalled();
      expect(estimatesApi.clearSelectedSubJob).toHaveBeenCalled();
    });

    it('if subJobId is NOT provided, should clear selected sub job', () => {
      const subject = TestBed.inject(LivecountJobsFacade);
      jest.spyOn(subject, 'patchJobById').mockImplementation();

      subject.setOrClearSubJob('job-id', 'sub-id', 'Sub Name');

      expect(estimatesApi.selectSubJob).toHaveBeenCalledWith({ id: 'sub-id', name: 'Sub Name' });
      expect(subject.patchJobById).toHaveBeenCalledWith('job-id', { subJobs: [{ id: 'sub-id', name: 'Sub Name' }] });
      expect(estimatesApi.clearSelectedSubJob).not.toHaveBeenCalled();
    });
  });

  describe('selectPendingJob', () => {
    it('should throw an error if no pending job to select', () => {
      const subject = TestBed.inject(LivecountJobsFacade);
      subject.pendingJobToSelect.set(undefined);

      expect(() => subject.selectPendingJob()).toThrow('No pending job to select');
    });

    it('should select estimate and update it, if there is no pending patch but customer id was not set before', () => {
      // Arrange
      const selectedEstimate = signal(undefined);
      jest.spyOn(estimatesApi, 'selectedEstimate').mockImplementation(selectedEstimate);
      jest.spyOn(estimatesApi, 'selectEstimate').mockImplementation((estimate) => {
        selectedEstimate.set(estimate);
      });

      const subject = TestBed.inject(LivecountJobsFacade);
      subject.pendingJobToSelect.set({ id: 'job-id', customerId: undefined } as EstimateWithCustomerId);

      // Act
      subject.selectPendingJob();

      // Assert
      expect(estimatesApi.selectEstimate).toHaveBeenCalledWith({ id: 'job-id' });
      expect(subject.pendingJobToSelect()).toBeUndefined();

      expect(store.dispatch).toHaveBeenCalledWith(updateCustomerForDrawingsOfEstimate({ estimateId: 'job-id' }));

      expect(estimatesApi.updateSelectedEstimate).toHaveBeenCalledWith({ id: 'job-id' }); // update with no new properties but will set the customerId if license is now checked out
    });

    it('should select estimate and update it, if there is a pending patch with changes', () => {
      // Arrange
      const selectedEstimate = signal(undefined);
      jest.spyOn(estimatesApi, 'selectedEstimate').mockImplementation(selectedEstimate);
      jest.spyOn(estimatesApi, 'selectEstimate').mockImplementation((estimate) => {
        selectedEstimate.set(estimate);
      });

      const subject = TestBed.inject(LivecountJobsFacade);
      subject.pendingJobToSelect.set({
        id: 'job-id',
        customerId: 'customer-id',
        name: 'Old Job Name',
        industry: undefined,
      } as EstimateWithCustomerId);

      // Act
      subject.patchJobById('job-id', { name: 'New Job Name', industry: Industry.Electrical });
      subject.selectPendingJob();

      // Assert
      expect(estimatesApi.selectEstimate).toHaveBeenCalledWith({
        id: 'job-id',
        customerId: 'customer-id',
        name: 'Old Job Name',
      });
      expect(subject.pendingJobToSelect()).toBeUndefined();

      expect(store.dispatch).toHaveBeenCalledWith(updateCustomerForDrawingsOfEstimate({ estimateId: 'job-id' }));

      expect(estimatesApi.updateSelectedEstimate).toHaveBeenCalledWith({
        id: 'job-id',
        customerId: 'customer-id',
        name: 'New Job Name',
        industry: Industry.Electrical,
      });
    });

    it('should select estimate but not update it, if the pending patch has no changes and the customer id is already set', () => {
      // Arrange
      const selectedEstimate = signal(undefined);
      jest.spyOn(estimatesApi, 'selectedEstimate').mockImplementation(selectedEstimate);
      jest.spyOn(estimatesApi, 'selectEstimate').mockImplementation((estimate) => {
        selectedEstimate.set(estimate);
      });

      const subject = TestBed.inject(LivecountJobsFacade);
      subject.pendingJobToSelect.set({
        id: 'job-id',
        customerId: 'customer-id',
        name: 'Old Job Name',
        measurementSystem: MeasurementSystem.MetricScale,
      } as EstimateWithCustomerId);

      // Act
      subject.patchJobById('job-id', { name: 'Old Job Name', measurementSystem: MeasurementSystem.MetricScale });
      subject.selectPendingJob();

      // Assert
      expect(estimatesApi.selectEstimate).toHaveBeenCalledWith({
        id: 'job-id',
        customerId: 'customer-id',
        name: 'Old Job Name',
        measurementSystem: MeasurementSystem.MetricScale,
      });
      expect(subject.pendingJobToSelect()).toBeUndefined();

      expect(store.dispatch).toHaveBeenCalledWith(updateCustomerForDrawingsOfEstimate({ estimateId: 'job-id' }));

      expect(estimatesApi.updateSelectedEstimate).not.toHaveBeenCalled();
    });
  });

  describe('patchJobById', () => {
    describe('if the job is selected', () => {
      describe('if the customer is selected', () => {
        (
          [
            {
              job: { id: 'job-id', name: 'Old Name' },
              patch: { name: 'New Name' },
              expectedUpdate: { id: 'job-id', name: 'New Name' },
              reason: 'name changed => update',
            },
            {
              job: { id: 'job-id', name: 'Same Name' },
              patch: { name: 'Same Name' },
              expectedUpdate: null,
              reason: 'same name => no update',
            },
            {
              job: { id: 'job-id' },
              patch: { industry: Industry.Electrical },
              expectedUpdate: { id: 'job-id', industry: Industry.Electrical },
              reason: 'industry changed => update',
            },
            {
              job: { id: 'job-id', industry: Industry.Electrical },
              patch: { industry: Industry.Electrical },
              expectedUpdate: null,
              reason: 'same industry => no update',
            },
            {
              job: { id: 'job-id' },
              patch: { measurementSystem: MeasurementSystem.UsScale },
              expectedUpdate: { id: 'job-id', measurementSystem: MeasurementSystem.UsScale },
              reason: 'measurement system changed => update',
            },
            {
              job: { id: 'job-id', measurementSystem: MeasurementSystem.MetricScale },
              patch: { measurementSystem: MeasurementSystem.MetricScale },
              expectedUpdate: null,
              reason: 'same measurement system => no update',
            },
            {
              job: { id: 'job-id' },
              patch: { subJobs: [{ id: 'sub-job-id', name: 'Sub Job Name' }] },
              expectedUpdate: { id: 'job-id', subJobs: [{ id: 'sub-job-id', name: 'Sub Job Name' }] },
              reason: 'sub jobs initialized => update',
            },
            {
              job: { id: 'job-id', subJobs: [{ id: 'sub-job-id', name: 'Sub Job Name' }] },
              patch: { subJobs: [{ id: 'sub-job-id', name: 'New Sub Job Name' }] },
              expectedUpdate: { id: 'job-id', subJobs: [{ id: 'sub-job-id', name: 'New Sub Job Name' }] },
              reason: 'name of existing sub job changed => update',
            },
            {
              job: { id: 'job-id', subJobs: [{ id: 'sub-job-id1', name: 'Sub Job 1' }] },
              patch: { subJobs: [{ id: 'sub-job-id2', name: 'Sub Job 2' }] },
              expectedUpdate: {
                id: 'job-id',
                subJobs: [
                  { id: 'sub-job-id1', name: 'Sub Job 1' },
                  { id: 'sub-job-id2', name: 'Sub Job 2' },
                ],
              },
              reason: 'new sub job added => update',
            },
            {
              job: { id: 'job-id', subJobs: [{ id: 'sub-job-id', name: 'Sub Job Name' }] },
              patch: { subJobs: [{ id: 'sub-job-id', name: 'Sub Job Name' }] },
              expectedUpdate: null,
              reason: 'existing sub job with same name => no update',
            },
          ] as {
            job: EstimateWithCustomerId;
            patch: JobPatch;
            expectedUpdate: Estimate;
            reason: string;
          }[]
        ).forEach(({ job, patch, expectedUpdate, reason }) => {
          it(`should update job if there are any changes (${reason})`, () => {
            jest.spyOn(estimatesApi, 'selectedEstimate').mockImplementation(signal(job));
            jest.spyOn(customerApi, 'customerSelected').mockImplementation(signal(true));

            const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);
            livecountJobsFacade.patchJobById(job.id, patch);

            if (expectedUpdate) {
              expect(estimatesApi.updateSelectedEstimate).toHaveBeenCalledWith(expectedUpdate);
            } else {
              expect(estimatesApi.updateSelectedEstimate).not.toHaveBeenCalled();
            }
          });
        });
      });

      describe('if the customer is not selected', () => {
        it('should remember the patches as pending until the customer is selected and apply it when the job is re-selected', () => {
          jest
            .spyOn(estimatesApi, 'selectedEstimate')
            .mockImplementation(signal({ id: 'job-id' } as EstimateWithCustomerId));
          const customerSelected = signal(false);
          jest.spyOn(customerApi, 'customerSelected').mockImplementation(customerSelected);

          const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);
          livecountJobsFacade.patchJobById('job-id', { name: 'New Name' });
          expect(estimatesApi.updateSelectedEstimate).not.toHaveBeenCalled();

          livecountJobsFacade.patchJobById('job-id', { industry: Industry.Electrical });
          expect(estimatesApi.updateSelectedEstimate).not.toHaveBeenCalled();

          livecountJobsFacade.setPendingJobToSelect({ id: 'job-id' } as EstimateWithCustomerId, undefined, undefined);
          customerSelected.set(true);
          livecountJobsFacade.selectPendingJob();
          expect(estimatesApi.updateSelectedEstimate).toHaveBeenCalledWith({
            id: 'job-id',
            name: 'New Name',
            industry: Industry.Electrical,
          });
        });
      });
    });

    describe('if the job is not selected', () => {
      it('should remember the patches as pending an apply them when the job is re-selected and the customer is selected', () => {
        const selectedEstimate = signal(undefined);
        jest.spyOn(estimatesApi, 'selectedEstimate').mockImplementation(selectedEstimate);
        jest.spyOn(estimatesApi, 'selectEstimate').mockImplementation((estimate) => {
          selectedEstimate.set(estimate);
        });
        const customerSelected = signal(false);
        jest.spyOn(customerApi, 'customerSelected').mockImplementation(customerSelected);

        const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);
        livecountJobsFacade.patchJobById('job-id', { name: 'New Name' });
        expect(estimatesApi.updateSelectedEstimate).not.toHaveBeenCalled();

        livecountJobsFacade.patchJobById('job-id', { industry: Industry.Electrical });
        expect(estimatesApi.updateSelectedEstimate).not.toHaveBeenCalled();

        livecountJobsFacade.setPendingJobToSelect({ id: 'job-id' } as EstimateWithCustomerId, undefined, undefined);
        customerSelected.set(true);
        livecountJobsFacade.selectPendingJob();
        expect(estimatesApi.updateSelectedEstimate).toHaveBeenCalledWith({
          id: 'job-id',
          name: 'New Name',
          industry: Industry.Electrical,
        });
      });
    });
  });

  describe('copyJob', () => {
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
    it('should dispatch an action to manage a job with new project', () => {
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);

      livecountJobsFacade.manageJobWithNewProject({ name: 'Test 1', id: '1', projectId: '1234' } as Estimate);

      expect(store.dispatch).toHaveBeenCalledWith(
        LivecountJobsActions.manageJobWithNewProject({
          pendingJobToSave: { name: 'Test 1', id: '1', projectId: '1234' },
          operation: PendingJobOperation.Create,
        } as any)
      );
    });
  });

  describe('updateJobWithNewProject', () => {
    it('should dispatch an action to update a job with new project', () => {
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);

      livecountJobsFacade.updateJobWithNewProject({ name: 'Test 1', id: '1', projectId: '1234' } as Estimate);

      expect(store.dispatch).toHaveBeenCalledWith(
        LivecountJobsActions.updateJobWithNewProject({
          pendingJobToSave: { name: 'Test 1', id: '1', projectId: '1234' },
          operation: PendingJobOperation.Update,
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

  describe('pendingJobToSave$', () => {
    it('should return a pendingJobToSave', (done) => {
      fakeSelector(LivecountJobsSelectors.getPendingJobToSave, of({ id: 'id' }));
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);

      livecountJobsFacade.pendingJobToSave$.subscribe((result) => {
        expect(result).toEqual({ id: 'id' });
        done();
      });
    });
  });

  describe('pendingJobOperation$', () => {
    it('should return a pendingJobOperation', (done) => {
      fakeSelector(LivecountJobsSelectors.getPendingJobOperation, of(PendingJobOperation.Create));
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);

      livecountJobsFacade.pendingJobOperation$.subscribe((result) => {
        expect(result).toEqual(PendingJobOperation.Create);
        done();
      });
    });
  });

  describe('isOnEditJob$', () => {
    it('should return isOnEditJob', (done) => {
      fakeSelector(LivecountJobsSelectors.getIsOnEditJob, of(true));
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);

      livecountJobsFacade.isOnEditJob$.subscribe((result) => {
        expect(result).toEqual(true);
        done();
      });
    });
  });

  describe('isOnEditJob', () => {
    it('should return isOnEditJob', () => {
      fakeSelector(LivecountJobsSelectors.getIsOnEditJob, of(true));
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);

      expect(livecountJobsFacade.isOnEditJob()).toEqual(true);
    });
  });
});
