import { HttpClientModule } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';
import { Observable, of } from 'rxjs';
import { CopyJobOrchestratorService } from '../services/copy-job-orchestrator.service';
import * as JobsActions from './jobs.actions';
import { LivecountJobsEffects } from './jobs.effects';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { MockService } from 'ng-mocks';
import { TranslocoService } from '@ngneat/transloco';

describe('JobsEffects', () => {
  let actions: Observable<any>;
  let effects: LivecountJobsEffects;
  const mepToastServiceStub = MockService(MepToastService);
  const translocoServiceStub = MockService(TranslocoService);

  const copyJobServiceStub = <any>{
    copyJob() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [
        LivecountJobsEffects,
        provideMockActions(() => actions),
        provideMockStore(),
        { provide: CopyJobOrchestratorService, useFactory: () => copyJobServiceStub },
        { provide: MepToastService, useValue: mepToastServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub },
      ],
    });

    effects = TestBed.inject(LivecountJobsEffects);
  });

  describe('copyJob$', () => {
    it('should copy a job', () => {
      spyOn(copyJobServiceStub, 'copyJob').and.returnValue(of({ job: { id: '1234' } }));

      actions = hot('-a-|', {
        a: JobsActions.copyJob({
          payload: { oldJobId: '', newJobName: '', copyDrawings: true, copyAnnotations: true },
        }),
      });
      const expected = hot('-a-|', { a: JobsActions.copyJobSuccess({ payload: <any>{ job: { id: '1234' } } }) });

      expect(effects.copyJob$).toBeObservable(expected);
      expect(copyJobServiceStub.copyJob).toHaveBeenCalledWith({
        oldJobId: '',
        newJobName: '',
        copyDrawings: true,
        copyAnnotations: true,
      });
    });

    it('should emit an appropriate action error', () => {
      const response = cold('#', null, 'Expected error');
      spyOn(copyJobServiceStub, 'copyJob').and.returnValue(response);

      actions = hot('-a-|', {
        a: JobsActions.copyJob({
          payload: { oldJobId: '', newJobName: '', copyDrawings: true, copyAnnotations: true },
        }),
      });

      const expected = hot('-a-|', { a: JobsActions.copyJobFailure({ error: 'Expected error' }) });

      expect(effects.copyJob$).toBeObservable(expected);
      expect(copyJobServiceStub.copyJob).toHaveBeenCalledWith({
        oldJobId: '',
        newJobName: '',
        copyDrawings: true,
        copyAnnotations: true,
      });
    });
  });

  describe('editEstimateToastMessage$', () => {
    it('should display a toast message when editEstimateSuccess action is dispatched with showSuccessToast set to true', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const toastService = TestBed.inject(MepToastService);
      const subject = TestBed.inject(LivecountJobsEffects);
      const action = EstimateActions.editEstimateSuccess({
        estimate: {
          id: 'estimate-id-1',
          name: 'name',
          projectId: 'project-id-1',
          projectName: 'Not Invited to Project',
          hasAccessToProject: false,
        } as Estimate,
        showSuccessToast: true,
      });
      actions = hot('-a', { a: action });
  
      spyOn(translocoService, 'translate').and.returnValue('Estimate edited successfully');
      spyOn(toastService, 'success');
  
      subject.editEstimateToastMessage$.subscribe(() => {
        expect(translocoService.translate).toHaveBeenCalledWith('mepEstimates.estimates.editEstimateStatus');
        expect(toastService.success).toHaveBeenCalledWith('Estimate edited successfully');
      });
    });
    it('should not display a toast message when editEstimateSuccess action is dispatched with showSuccessToast set to false', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const toastService = TestBed.inject(MepToastService);
      const subject = TestBed.inject(LivecountJobsEffects);
      const action = EstimateActions.editEstimateSuccess({
        estimate: {
          id: 'estimate-id-1',
          name: 'name',
          projectId: 'project-id-1',
          projectName: 'Not Invited to Project',
          hasAccessToProject: false,
        } as Estimate,
        showSuccessToast: false,
      });
      actions = hot('-a', { a: action });
  
      spyOn(translocoService, 'translate');
      spyOn(toastService, 'success');
  
      subject.editEstimateToastMessage$.subscribe(() => {
        expect(translocoService.translate).not.toHaveBeenCalled();
        expect(toastService.success).not.toHaveBeenCalled();
      });
    });
  })
});
