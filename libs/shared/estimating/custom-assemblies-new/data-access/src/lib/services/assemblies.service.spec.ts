import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import {
  Assembly,
  AssemblyListResponse,
  CalculationBaseType,
  CreateAssemblyRequest,
  ItemsRequest,
  ReplaceAssemblyRequest,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/model';

import { AssembliesConfig } from '../config/assemblies.config';
import { AssembliesService } from './assemblies.service';
import { AssembliesHelper } from './assemblies-helper.spec';

describe('AssembliesService', () => {
  beforeEach(() => {
    const config: AssembliesConfig = {} as any;

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AssembliesService, { provide: AssembliesConfig, useFactory: () => config }],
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
      AssembliesHelper.getAllItemsNoPagesScenario
    ].forEach((scenario) => {
      it(`get All Assemblies - ${scenario.testDescription}`, async () => {
        const dummyListId = 'dummyListId';
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: AssembliesService = TestBed.inject(AssembliesService);
        let emission = undefined;

        const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
        config.assemblyURI = 'http://assembly.service';

        service.getAllAssemblies(dummyListId).subscribe((e) => emission = e);

        for (let i = 0; i < scenario.pageResponses.length; i++) {
          AssembliesHelper.setHttpTestRequest(httpTestController, scenario.pageResponses[i], config.assemblyURI + `/assemblies?listId=${dummyListId}&pageNumber=${i + 1}&pageSize=100`, 'GET')
        }
        expect(emission.length).toEqual(scenario.expectedItems.length);

        for (let i = 0; i < emission.length; i++) {
          expect(emission[i]).toEqual(scenario.expectedItems[i]);
        }
      });
    });
  });

  describe('deleteAssembly', () => {
    it('should call delete', () => {
      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assemblyURI = 'http://customassemblies.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.deleteAssembly('123-tt894-sjjf-3756').subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://customassemblies.service/assemblies/123-tt894-sjjf-3756');
      request.flush('');

      expect(request.request.method).toEqual('DELETE');
      expect(result.length).toEqual(1);
      expect(result[0]).toEqual('');
    });
  });

  describe('saveAssemblyItems', () => {
    it('should call save items', () => {
      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assemblyURI = 'http://customassemblies.service';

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
              frequency: 1
            }
          }
        ],
      };
      
      const result = [];
      assembliesService.saveAssemblyItems(itemRequest).subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://customassemblies.service/items/');
      request.flush('');
      expect(request.request.method).toEqual('POST');
      expect(result.length).toEqual(1);
    });
  });

  describe('createAssembly', () => {
    it('should call create', () => {
      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assemblyURI = 'http://customassemblies.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const createRequest: CreateAssemblyRequest = {
        assemblyId: 'assemblyId',
        listId: 'dummyListId',
        description: 'dummyDescription'
      };
      
      const result = [];
      assembliesService.createAssembly(createRequest).subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://customassemblies.service/assemblies');
      request.flush('');
      expect(request.request.method).toEqual('POST');
      expect(result.length).toEqual(1);
    });
  });

  describe('editAssembly', () => {
    it('should call put method on files', () => {
      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assemblyURI = 'http://assemblies.service';
      const replaceAssemblyRequest : ReplaceAssemblyRequest = {
        description: 'description',
        listId: 'listId'
      };

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.editAssembly('123-tt894-sjjf-3756', replaceAssemblyRequest).subscribe((res) => result.push(res));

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
      AssembliesHelper.getAllItemsNoPagesScenario
    ].forEach((scenario) => {
      it(`get All Items - ${scenario.testDescription}`, async () => {
        const dummyAssemblyId = 'dummyAssemblyId';
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: AssembliesService = TestBed.inject(AssembliesService);
        let emission = undefined;

        const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
        config.assemblyURI = 'http://assembly.service';

        service.getAllItems(dummyAssemblyId).subscribe((e) => emission = e);

        for (let i = 0; i < scenario.pageResponses.length; i++) {
          AssembliesHelper.setHttpTestRequest(httpTestController, scenario.pageResponses[i], config.assemblyURI + `/items?assemblyId=${dummyAssemblyId}&pageNumber=${i + 1}&pageSize=100`, 'GET')
        }
        expect(emission.length).toEqual(scenario.expectedItems.length);

        for (let i = 0; i < emission.length; i++) {
          expect(emission[i]).toEqual(scenario.expectedItems[i]);
        }
      });
    });
  });
});
