import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import {
  Assembly,
  AssemblyListResponse,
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

  describe('getAssemblies', () => {
    it('should get assemblies list by list id', () => {
      const assemblies: Assembly[] = [
        { id: '123', path: 'List1' } as Assembly,
        { id: '1234', path: 'List1/List2' } as Assembly,
      ];

      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assetURI = 'http://asset.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.getAssemblies('listId').subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://asset.service/files/list/listId');
      request.flush(assemblies);

      expect(request.request.method).toEqual('GET');
      expect(result.length).toEqual(1);
      expect(result[0].length).toEqual(assemblies.length);
    });
  });

  describe('deleteAssembly', () => {
    it('should call delete', () => {
      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assetURI = 'http://customassemblies.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.deleteAssembly('123-tt894-sjjf-3756').subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://customassemblies.service/files/123-tt894-sjjf-3756');
      request.flush('');

      expect(request.request.method).toEqual('DELETE');
      expect(result.length).toEqual(1);
      expect(result[0]).toEqual('');
    });
  });

  describe('deleteAssembliesList', () => {
    it('should call delete', () => {
      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assetURI = 'http://customassemblies.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.deleteAssembliesList('123-tt894-sjjf-3756').subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne(
        'http://customassemblies.service/lists?listId=123-tt894-sjjf-3756'
      );
      request.flush('');

      expect(request.request.method).toEqual('DELETE');
      expect(result.length).toEqual(1);
      expect(result[0]).toEqual('');
    });
  });

  describe('moveAssembly', () => {
    it('should call put method on files', () => {
      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assetURI = 'http://customassemblies.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.moveAssembly('123-tt894-sjjf-3756', '123-tt894-srjf-3356').subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://customassemblies.service/files');
      request.flush('');

      expect(request.request.method).toEqual('PUT');
      expect(result.length).toEqual(1);
    });
  });

  describe('duplicateAssembly', () => {
    it('should call post method when duplicate a file', () => {
      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assetURI = 'http://customassemblies.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.duplicateAssembly('123-tt894-sjjf-3756').subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://customassemblies.service/files/duplicate');
      request.flush('');

      expect(request.request.method).toEqual('POST');
      expect(result.length).toEqual(1);
    });
  });
});
