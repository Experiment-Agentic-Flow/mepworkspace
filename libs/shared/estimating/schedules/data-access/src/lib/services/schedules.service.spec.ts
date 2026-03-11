import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SchedulesService } from './schedules.service';
import { SCHEDULES_BASE_URI } from '@hcworkspace/shared/estimating/schedules/tokens';

describe('AiDesignationsService ', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [SchedulesService, { provide: SCHEDULES_BASE_URI, useValue: 'http://assemblies.service' }],
    });
  });

  it('should be created', () => {
    const aiDesignationsService: SchedulesService = TestBed.inject(SchedulesService);
    expect(aiDesignationsService).toBeTruthy();
  });

  describe('orchestrateGetAiDesignations', () => {
    it('should call getAiDesignations', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const aiDesignationsService: SchedulesService = TestBed.inject(SchedulesService);

      const updateRequest = <any>{
        drawingUrl: 'drawingUrl',
        estimateId: 'estimateId',
        snapshotImageUrl: 'drawingSnapshotUrl',
      };

      const result = [];
      aiDesignationsService.getAiSchedules(updateRequest).subscribe((res) => result.push(res));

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
      const aiDesignationsService: SchedulesService = TestBed.inject(SchedulesService);

      const createRequest = [
        <any>{
          drawingId: 'drawingId',
          estimateId: 'estimateId',
          description: 'Test Description',
          categories: ['category1', 'category2'],
        }
      ];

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

   describe('getAiDesignationsByListIds', () => {
    it('should call getbylistIds', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const aiDesignationsService: SchedulesService = TestBed.inject(SchedulesService);

      const getRequest = <any>['listId1', 'listId2'];

      const result = [];
      aiDesignationsService.getAiDesignationsByListIds(getRequest).subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne(
        'http://assemblies.service/assemblies/getbylistIds?listIds=listId1,listId2'
      );
      request.flush('');
      expect(request.request.method).toEqual('GET');
      expect(result.length).toEqual(1);
    });

    it('should not call getbylistIds if there are no ids in the list', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const aiDesignationsService: SchedulesService = TestBed.inject(SchedulesService);

      const getRequest = <any>[];

      const result = [];
      aiDesignationsService.getAiDesignationsByListIds(getRequest).subscribe((res) => result.push(res));

      expect(result[0]).toEqual([]);
    });
  });
});
