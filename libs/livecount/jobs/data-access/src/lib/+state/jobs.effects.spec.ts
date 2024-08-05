import { HttpClientModule } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';
import { Observable, of } from 'rxjs';
import { CopyJobOrchestratorService } from '../services/copy-job-orchestrator.service';
import * as JobsActions from './jobs.actions';
import { LivecountJobsEffects } from './jobs.effects';

describe('JobsEffects', () => {
  let actions: Observable<any>;
  let effects: LivecountJobsEffects;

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
});
