import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import {
  Assembly,
  AssemblyListResponse,
  ReplaceAssemblyRequest,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/model';

import { AssembliesConfig } from '../config/assemblies.config';
import { AssembliesService } from './assemblies.service';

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

  // describe('getAssemblies', () => {
  //   it('should get assemblies list by list id', () => {
  //     const assemblies: Assembly[] = [
  //       { id: '123' } as Assembly,
  //       { id: '1234' } as Assembly,
  //     ];

  //     const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
  //     config.assemblyURI = 'http://assembly.service';

  //     const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
  //     const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

  //     const result = [];
  //     assembliesService.getAllAssemblies('listId').subscribe((res) => result.push(res));

  //     //TODO
  //     const request = httpTestingController.expectOne('http://assembly.service/assemblies?listId=listId&pageNumber=1&pageSize=100');
  //     request.flush(assemblies);

  //     expect(request.request.method).toEqual('GET');
  //     expect(result.length).toEqual(1);
  //     expect(result[0].length).toEqual(assemblies.length);
  //   });
  // });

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

  // describe('duplicateAssembly', () => {
  //   it('should call post method when duplicate a file', () => {
  //     const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
  //     config.assetURI = 'http://customassemblies.service';

  //     const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
  //     const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

  //     const result = [];
  //     assembliesService.duplicateAssembly('123-tt894-sjjf-3756').subscribe((res) => result.push(res));

  //     const request = httpTestingController.expectOne('http://customassemblies.service/files/duplicate');
  //     request.flush('');

  //     expect(request.request.method).toEqual('POST');
  //     expect(result.length).toEqual(1);
  //   });
  // });
});
