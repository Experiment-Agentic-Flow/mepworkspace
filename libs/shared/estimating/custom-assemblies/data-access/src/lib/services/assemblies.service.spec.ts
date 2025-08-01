import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  AISchedule,
  CalculationBaseType,
  CreateAssemblyRequest,
  ItemSourceType,
  ItemsRequest,
  ReplaceAssemblyRequest,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { AssembliesService } from './assemblies.service';
import { AssembliesHelper } from './assemblies-helper.spec';
import { ASSEMBLY_BASE_URI } from '@hcworkspace/shared/estimating/custom-assemblies/tokens';
import { UpdateAssemblyRequest } from '../models/update-assembly-request';

describe('AssembliesService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AssembliesService, { provide: ASSEMBLY_BASE_URI, useValue: 'http://assemblies.service' }],
    });
  });

  it('should be created', () => {
    const assembliesService: AssembliesService = TestBed.inject(AssembliesService);
    expect(assembliesService).toBeTruthy();
  });

  describe('getAllAssemblies', () => {
    [
      AssembliesHelper.getAllAssembliesOnlyOnePageScenario,
      AssembliesHelper.getAllAssembliesMultiplePagesScenario,
      AssembliesHelper.getAllAssembliesDuplicateIds,
      AssembliesHelper.getAllAssembliesDuplicateDescriptions,
      AssembliesHelper.getAllAssembliesDuplicateProperties,
      AssembliesHelper.getAllItemsNoPagesScenario,
    ].forEach((scenario) => {
      it(`get All Assemblies - ${scenario.testDescription}`, async () => {
        const dummyListId = 'dummyListId';
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: AssembliesService = TestBed.inject(AssembliesService);
        let emission = undefined;

        const assemblyURI = TestBed.inject(ASSEMBLY_BASE_URI);

        service.getAllAssemblies(dummyListId).subscribe((e) => (emission = e));

        for (let i = 0; i < scenario.pageResponses.length; i++) {
          AssembliesHelper.setHttpTestRequest(
            httpTestController,
            scenario.pageResponses[i],
            assemblyURI + `/assemblies?listId=${dummyListId}&pageNumber=${i + 1}&pageSize=100`,
            'GET'
          );
        }
        expect(emission.length).toEqual(scenario.expectedItems.length);

        for (let i = 0; i < emission.length; i++) {
          expect(emission[i]).toEqual(scenario.expectedItems[i]);
        }
      });
    });

    it('get All Assemblies - should get assembly headers based on list id and orderBy', async () => {
      const dummyListId = 'dummyListId';
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: AssembliesService = TestBed.inject(AssembliesService);
      let emission = undefined;

      const assemblyURI = TestBed.inject(ASSEMBLY_BASE_URI);

      service.getAllAssemblies(dummyListId, 'orderBy').subscribe((e) => (emission = e));

      const pageResponse = {
        items: [
          { id: 'assembly1Id', description: 'Assembly 1' },
          { id: 'assembly2Id', description: 'Assembly 2' },
        ],
        itemCount: 2,
        totalItems: 2,
        totalPages: 1,
      };
      const expectedItems = [
        { id: 'assembly1Id', description: 'Assembly 1' },
        { id: 'assembly2Id', description: 'Assembly 2' },
      ];

      AssembliesHelper.setHttpTestRequest(
        httpTestController,
        pageResponse,
        assemblyURI + `/assemblies?listId=${dummyListId}&pageNumber=1&pageSize=100&orderBy=orderBy`,
        'GET'
      );

      expect(emission.length).toEqual(expectedItems.length);

      for (let i = 0; i < emission.length; i++) {
        expect(emission[i]).toEqual(expectedItems[i]);
      }
    });
  });

  describe('deleteAssembly', () => {
    it('should call delete', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.deleteAssembly('123-tt894-sjjf-3756').subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://assemblies.service/assemblies/123-tt894-sjjf-3756');
      request.flush('');

      expect(request.request.method).toEqual('DELETE');
      expect(result.length).toEqual(1);
      expect(result[0]).toEqual('');
    });
  });

  describe('saveAssemblyItems', () => {
    it('should call save items', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const itemRequest: ItemsRequest = {
        assemblyId: 'assemblyId',
        items: [
          {
            operation: 'operation',
            itemId: 'itemId',
            item: {
              sourceId: 'source',
              source: ItemSourceType.Topaz,
              calculationBase: CalculationBaseType.Length,
              quantity: 1,
              frequency: 1,
              sanitizedProps: {
                frequency: null,
                quantity: 'NULL',
              },
              isQuotedItem: false,
            },
          },
        ],
      };

      const result = [];
      assembliesService.saveAssemblyItems(itemRequest).subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://assemblies.service/items/');
      request.flush('');
      expect(request.request.method).toEqual('POST');
      expect(result.length).toEqual(1);
    });
  });

  describe('createAssembly', () => {
    it('should call create', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const createRequest: CreateAssemblyRequest = {
        assemblyId: 'assemblyId',
        listId: 'dummyListId',
        description: 'dummyDescription',
      };

      const result = [];
      assembliesService.createAssembly(createRequest).subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://assemblies.service/assemblies');
      request.flush('');
      expect(request.request.method).toEqual('POST');
      expect(result.length).toEqual(1);
    });
  });

   describe('orchestrateUpdateAssembly', () => {
    it('should call updateAssembly', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const updateRequest = <any>{
        assemblyId: '1345679',
        listId: 'dummyListId',
        description: 'dummyDescription',
      };

      const result = [];
      assembliesService.orchestrateUpdateAssembly(updateRequest).subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://assemblies.service/assemblyorchestrator/UpdateAssembly');
      request.flush('');
      expect(request.request.method).toEqual('POST');
      expect(result.length).toEqual(1);
    });
  });

  describe('orchestrateCreateAssembly', () => {
    it('should call CreateAssembly', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const updateRequest = <any>{
        assemblyId: '1345679',
        listId: 'dummyListId',
        description: 'dummyDescription',
      };

      const result = [];
      assembliesService.orchestrateCreateAssembly(updateRequest).subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://assemblies.service/assemblyorchestrator/CreateAssembly');
      request.flush('');
      expect(request.request.method).toEqual('POST');
      expect(result.length).toEqual(1);
    });
  });


  describe('editAssembly', () => {
    it('should call put method on files', () => {
      const replaceAssemblyRequest: ReplaceAssemblyRequest = {
        description: 'description',
        listId: 'listId',
      };

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService
        .editAssembly('123-tt894-sjjf-3756', replaceAssemblyRequest)
        .subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://assemblies.service/assemblies/123-tt894-sjjf-3756');
      request.flush('');

      expect(request.request.method).toEqual('PUT');
      expect(result.length).toEqual(1);
    });
  });

  describe('getAllItems', () => {
    [
      AssembliesHelper.getAllItemsOnlyOnePageScenario,
      AssembliesHelper.getAllItemsMultiplePagesScenario,
      AssembliesHelper.getAllItemsDuplicateIds,
      AssembliesHelper.getAllItemsDuplicateDescriptions,
      AssembliesHelper.getAllItemsDuplicateProperties,
      AssembliesHelper.getAllItemsNoPagesScenario,
    ].forEach((scenario) => {
      it(`get All Items - ${scenario.testDescription}`, async () => {
        const dummyAssemblyId = 'dummyAssemblyId';
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: AssembliesService = TestBed.inject(AssembliesService);
        let emission = undefined;
        const assemblyURI = TestBed.inject(ASSEMBLY_BASE_URI);
        service.getAllItems(dummyAssemblyId).subscribe((e) => (emission = e));

        for (let i = 0; i < scenario.pageResponses.length; i++) {
          AssembliesHelper.setHttpTestRequest(
            httpTestController,
            scenario.pageResponses[i],
            assemblyURI + `/items?assemblyId=${dummyAssemblyId}&pageNumber=${i + 1}&pageSize=100`,
            'GET'
          );
        }
        expect(emission.length).toEqual(scenario.expectedItems.length);

        for (let i = 0; i < emission.length; i++) {
          expect(emission[i]).toEqual(scenario.expectedItems[i]);
        }
      });
    });
  });

  it('moveAssembly - should move assembly position in the list or into another list, by adjusting the orderKey property', async () => {
    const assemblyURI = TestBed.inject(ASSEMBLY_BASE_URI);
    const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
    const service: AssembliesService = TestBed.inject(AssembliesService);
    const emits = [];

    service
      .moveAssembly('assemblyId', 'lowerBoundId', 'upperBoundId', 'destinationListId')
      .subscribe((response) => emits.push(response));

    const testRequest = httpTestController.expectOne(`${assemblyURI}/assemblies/assemblyId/move`);
    testRequest.flush({ data: {} });

    expect(testRequest.request.body).toEqual({ lowerBoundId: 'lowerBoundId', upperBoundId: 'upperBoundId', destinationListId: 'destinationListId' });
    expect(testRequest.request.method).toEqual('POST');
    expect(emits[0]).toBeTruthy();
  });

  describe('getAISchedules', () => {
    it('should return mock schedules with the specified drawingId', () => {
      const service: AssembliesService = TestBed.inject(AssembliesService);
      const drawingId = 'test-drawing-123';
      const result: AISchedule[] = [];
      
      service.getAISchedules(drawingId).subscribe((schedules) => {
        result.push(...schedules);
      });
      
      expect(result.length).toBe(2);
      expect(result[0].drawingId).toEqual(drawingId);
      expect(result[1].drawingId).toEqual(drawingId);
      expect(result[0].scheduleName).toEqual('Schedule 1');
      expect(result[1].scheduleName).toEqual('Schedule 2');
      expect(result[0].designations.length).toBe(2);
      expect(result[1].designations.length).toBe(1);
      expect(result[0].designations[0].description).toEqual('Designation 1');
      expect(result[0].designations[1].description).toEqual('Designation 2');
      expect(result[1].designations[0].description).toEqual('Designation 3');
    });

    it('should generate unique ids for schedules and designations', () => {
      const service: AssembliesService = TestBed.inject(AssembliesService);
      const drawingId = 'test-drawing-456';
      const result: AISchedule[] = [];
      
      service.getAISchedules(drawingId).subscribe((schedules) => {
        result.push(...schedules);
      });
      
      // Verify all IDs are defined
      expect(result[0].id).toBeDefined();
      expect(result[1].id).toBeDefined();
      expect(result[0].designations[0].id).toBeDefined();
      expect(result[0].designations[1].id).toBeDefined();
      expect(result[1].designations[0].id).toBeDefined();
      
      // Verify schedule IDs are different
      expect(result[0].id).not.toEqual(result[1].id);
      
      // Verify designation IDs are different
      expect(result[0].designations[0].id).not.toEqual(result[0].designations[1].id);
      expect(result[0].designations[0].id).not.toEqual(result[1].designations[0].id);
    });
  });
});
