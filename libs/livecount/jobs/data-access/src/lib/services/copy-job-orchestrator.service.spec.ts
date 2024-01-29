import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LivecountJobsConfig } from '../config/jobs.config';
import { CopyJobOrchestratorService } from './copy-job-orchestrator.service';
import { COPYJOB_ORCHESTRATOR_URI_BASE } from '@hcworkspace/shared/estimating/estimates/tokens';

describe('CopyJobOrchestratorService', () => {
  let copyJobOrchestratorService: CopyJobOrchestratorService;
  let jobsConfig: LivecountJobsConfig;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CopyJobOrchestratorService, { provide: COPYJOB_ORCHESTRATOR_URI_BASE, useValue: 'http://copyJobOrchestrator.service/copyJobOrchestratorService' }],
    });

    copyJobOrchestratorService = TestBed.inject(CopyJobOrchestratorService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  describe('copyJob', () => {
    it('should call the copyJobOrchestrator service with a copy job request', () => {
      const expected =  <any>{copyAnnotations: true, copyDrawings: true, newJobName: "New job test", oldJobId: "1234"}      
      
      copyJobOrchestratorService.copyJob(expected).subscribe();
  
      const req = httpTestingController.expectOne(COPYJOB_ORCHESTRATOR_URI_BASE + '/copyJob');
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual(expected);
    });
  });
});

