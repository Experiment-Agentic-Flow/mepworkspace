import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AiDesignationsService } from './ai-designations.service';
import { ASSEMBLY_BASE_URI } from '@hcworkspace/shared/estimating/content/assembly-library/tokens';

describe('AiDesignationsService ', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AiDesignationsService, { provide: ASSEMBLY_BASE_URI, useValue: 'http://assemblies.service' }],
    });
  });

  it('should be created', () => {
    const aiDesignationsService: AiDesignationsService = TestBed.inject(AiDesignationsService);
    expect(aiDesignationsService).toBeTruthy();
  });

  describe('orchestrateGetAiDesignations', () => {
    it('should call getAiDesignations', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const aiDesignationsService: AiDesignationsService = TestBed.inject(AiDesignationsService);

      const updateRequest = <any>{
        drawingUrl: 'drawingUrl',
        estimateId: 'estimateId',
        snapshotImageUrl: 'drawingSnapshotUrl',
      };

      const result = [];
      aiDesignationsService.getAiDesignations(updateRequest).subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne(
        'http://assemblies.service/aiDesignationsOrchestrator/getAiDesignations'
      );
      request.flush('');
      expect(request.request.method).toEqual('POST');
      expect(result.length).toEqual(1);
    });
  });

  describe('createAiDesignationsAndContentList', () => {
    it('should call createAiDesignationsAndContentList', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const aiDesignationsService: AiDesignationsService = TestBed.inject(AiDesignationsService);

      const createRequest = <any>{
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        description: 'Test Description',
        categories: ['category1', 'category2'],
      };

      const result = [];
      aiDesignationsService.createAiDesignationsAndContentList(createRequest).subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne(
        'http://assemblies.service/aiDesignationsOrchestrator/CreateAiDesignationsAndContentList'
      );
      request.flush('');
      expect(request.request.method).toEqual('POST');
      expect(result.length).toEqual(1);
    });
  });
});
