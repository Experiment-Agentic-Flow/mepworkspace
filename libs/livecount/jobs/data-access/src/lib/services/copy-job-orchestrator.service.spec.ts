import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LivecountJobsConfig } from '../config/jobs.config';
import { CopyJobOrchestratorService } from './copy-job-orchestrator.service';

describe('CopyJobOrchestratorService', () => {
  let copyJobOrchestratorService: CopyJobOrchestratorService;
  let jobsConfig: LivecountJobsConfig;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    jobsConfig = {
      copyJobOrchestratorURI: 'copyJobOrchestrator-uri',
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CopyJobOrchestratorService, { provide: LivecountJobsConfig, useValue: jobsConfig }],
    });

    copyJobOrchestratorService = TestBed.inject(CopyJobOrchestratorService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  describe('copyJob', () => {
    it('should call the copyJobOrchestrator service with a copy job request', () => {
      const uri = 'http://copyJobOrchestrator.service/copyJobOrchestratorService';
      jobsConfig.copyJobOrchestratorURI = uri;
      const expected =  <any>{copyAnnotations: true, copyDrawings: true, newJobName: "New job test", oldJobId: "1234"}      
      
      copyJobOrchestratorService.copyJob(expected).subscribe();
  
      const req = httpTestingController.expectOne(uri + '/copyJob');
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual(expected);
    });
  });
});

