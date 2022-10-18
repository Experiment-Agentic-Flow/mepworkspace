import { TestBed, async } from '@angular/core/testing';
import { Observable, of } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { NxModule, DataPersistence } from '@nrwl/angular';
import { LivecountJobsEffects } from './jobs.effects';
import { HttpClientModule } from '@angular/common/http';
import { LivecountJobsConfig } from '../config/jobs.config';
import * as JobsActions from './jobs.actions';
import { CopyJobOrchestratorService } from '../services/copy-job-orchestrator.service';
import { hot, cold } from 'jasmine-marbles';

const config: LivecountJobsConfig = <any>{ costLibraryURI: 'https://dev-costlibraryTest' };

describe('JobsEffects', () => {
  let actions: Observable<any>;
  let effects: LivecountJobsEffects;

  const copyJobServiceStub = <any>{
    copyJob() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule, NxModule.forRoot()],
      providers: [
        LivecountJobsEffects,
        DataPersistence,
        provideMockActions(() => actions),
        provideMockStore(),
        { provide: LivecountJobsConfig, useFactory: () => config },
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
