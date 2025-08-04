import { TestBed } from '@angular/core/testing';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { CopyJobOrchestratorService } from '../services/copy-job-orchestrator.service';
import { LivecountJobsActions } from './jobs.actions';
import { LivecountJobsEffects } from './jobs.effects';

describe('JobsEffects', () => {
  let actions$: Observable<any>;
  let copyJobOrchestratorService: CopyJobOrchestratorService;
  let mepToastService: MepToastService;
  let translocoService: TranslocoService;

  beforeEach(() => {
    copyJobOrchestratorService = MockService(CopyJobOrchestratorService, {
      copyJob: jest.fn().mockResolvedValue(EMPTY),
    });

    mepToastService = MockService(MepToastService);
    jest.spyOn(mepToastService, 'success').mockImplementation();

    translocoService = MockService(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((key) => key);

    TestBed.configureTestingModule({
      providers: [
        LivecountJobsEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: CopyJobOrchestratorService, useValue: copyJobOrchestratorService },
        { provide: MepToastService, useValue: mepToastService },
        { provide: TranslocoService, useValue: translocoService },
      ],
    });
  });

  describe('copyJob$', () => {
    it('should copy a job', () => {
      jest
        .spyOn(copyJobOrchestratorService, 'copyJob')
        .mockClear()
        .mockReturnValue(of({ job: { id: '1234' } }));

      actions$ = hot('-a-|', {
        a: LivecountJobsActions.copyJob({
          payload: { oldJobId: '', newJobName: '', copyDrawings: true, copyAnnotations: true },
        }),
      });
      const expected = hot('-a-|', {
        a: LivecountJobsActions.copyJobSuccess({ payload: <any>{ job: { id: '1234' } } }),
      });

      const effects = TestBed.inject(LivecountJobsEffects);

      expect(effects.copyJob$).toBeObservable(expected);
      expect(effects.copyJob$).toSatisfyOnFlush(() => {
        expect(copyJobOrchestratorService.copyJob).toHaveBeenCalledWith({
          oldJobId: '',
          newJobName: '',
          copyDrawings: true,
          copyAnnotations: true,
        });
      });
    });

    it('should emit an appropriate action error', () => {
      const response = cold('#', null, 'Expected error');
      (copyJobOrchestratorService.copyJob as jest.Mock).mockReturnValue(response);

      actions$ = hot('-a-|', {
        a: LivecountJobsActions.copyJob({
          payload: { oldJobId: '', newJobName: '', copyDrawings: true, copyAnnotations: true },
        }),
      });

      const expected = hot('-a-|', { a: LivecountJobsActions.copyJobFailure({ error: 'Expected error' }) });

      const effects = TestBed.inject(LivecountJobsEffects);

      expect(effects.copyJob$).toBeObservable(expected);
      expect(effects.copyJob$).toSatisfyOnFlush(() => {
        expect(copyJobOrchestratorService.copyJob).toHaveBeenCalledWith({
          oldJobId: '',
          newJobName: '',
          copyDrawings: true,
          copyAnnotations: true,
        });
      });
    });
  });

  describe('editEstimateToastMessage$', () => {
    it('should display a toast message when updateSelectedEstimateSuccess action is dispatched with showSuccessToast set to true', () => {
      const action = EstimateActions.updateSelectedEstimateSuccess({
        estimate: {
          id: 'estimate-id-1',
          name: 'name',
          projectId: 'project-id-1',
          projectName: 'Not Invited to Project',
          hasAccessToProject: false,
        } as Estimate,
        showSuccessToast: true,
      });
      actions$ = hot('-a', { a: action });

      const subject = TestBed.inject(LivecountJobsEffects);

      expect(subject.editEstimateToastMessage$).toSatisfyOnFlush(() => {
        expect(translocoService.translate).toHaveBeenCalledWith('mepEstimates.estimates.editEstimateStatus');
        expect(mepToastService.success).toHaveBeenCalledWith('mepEstimates.estimates.editEstimateStatus');
      });
    });
    it('should not display a toast message when updateSelectedEstimateSuccess action is dispatched with showSuccessToast set to false', () => {
      const action = EstimateActions.updateSelectedEstimateSuccess({
        estimate: {
          id: 'estimate-id-1',
          name: 'name',
          projectId: 'project-id-1',
          projectName: 'Not Invited to Project',
          hasAccessToProject: false,
        } as Estimate,
        showSuccessToast: false,
      });
      actions$ = hot('-a', { a: action });

      const subject = TestBed.inject(LivecountJobsEffects);

      expect(subject.editEstimateToastMessage$).toSatisfyOnFlush(() => {
        expect(translocoService.translate).not.toHaveBeenCalled();
        expect(mepToastService.success).not.toHaveBeenCalled();
      });
    });
  });
});
