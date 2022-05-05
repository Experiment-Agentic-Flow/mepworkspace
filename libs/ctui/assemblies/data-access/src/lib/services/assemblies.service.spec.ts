import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Assembly, AssemblyDetail, AssemblyFolderResponse } from '@hcworkspace/ctui/assemblies/model';
import { AssembliesConfig } from '../config/assemblies.config';
import { AssembliesService } from './assemblies.service';

describe('AssembliesService', () => {
  beforeEach(() => {
    const config: AssembliesConfig = <any>{};

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AssembliesService, { provide: AssembliesConfig, useFactory: () => config }],
    });
  });

  it('should be created', () => {
    const assembliesService: AssembliesService = TestBed.inject(AssembliesService);
    expect(assembliesService).toBeTruthy();
  });

  describe('mapAssemblyFolderResponseToAssemblyFolder', () => {
    it('should map object and set ParentId to null ', () => {
      let assemblyFolderR = <AssemblyFolderResponse>{
        id: '122sd-rr-4f-wwsf-6',
        path: 'ctuiRoot/Electrical/123W',
      };
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);
      let result = assembliesService.mapAssemblyFolderResponseToAssemblyFolder(assemblyFolderR);

      expect(result.id).toEqual(assemblyFolderR.id);
      expect(result.path).toEqual(assemblyFolderR.path);
      expect(result.folderName).toEqual('123W');
      expect(result.parentId).toBeNull();
      expect(result.hasItems).toBeTruthy();
    });

    it('should map object and set ParentId to received parameter ', () => {
      let assemblyFolderR = <AssemblyFolderResponse>{
        id: '122sd-rr-4f-wwsf-6',
        path: 'ctuiRoot/Electrical/123W',
      };
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);
      let result = assembliesService.mapAssemblyFolderResponseToAssemblyFolder(assemblyFolderR, '123-tt894-sjjf-3756');

      expect(result.id).toEqual(assemblyFolderR.id);
      expect(result.path).toEqual(assemblyFolderR.path);
      expect(result.folderName).toEqual('123W');
      expect(result.parentId).toEqual('123-tt894-sjjf-3756');
      expect(result.hasItems).toBeTruthy();
    });
  });

  describe('getAssembliesForFolderByParentId', () => {
    it('should get assemblies folders by parent id', () => {
      const assembliesFolders: AssemblyFolderResponse[] = <any>[
        { id: '123', path: 'Folder1' },
        { id: '1234', path: 'Folder1/Folder2' },
      ];

      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.customAssemblyURI = 'http://customassemblies.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.getAssembliesForFolderByParentId('123-tt894-sjjf-3756').subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne(
        'http://customassemblies.service/folder/folders/123-tt894-sjjf-3756'
      );
      request.flush(assembliesFolders);

      expect(request.request.method).toEqual('GET');
      expect(result.length).toEqual(1);
      expect(result[0].length).toEqual(assembliesFolders.length);
    });
  });

  describe('getAssembliesForFolderByParentPath', () => {
    it('should get assemblies folders by parent path', () => {
      const assembliesFolders: AssemblyFolderResponse[] = <any>[
        { id: '123', path: 'Folder1' },
        { id: '1234', path: 'Folder1/Folder2' },
      ];

      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.customAssemblyURI = 'http://customassemblies.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.getAssembliesForFolderByParentPath().subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://customassemblies.service/folder/folders');
      request.flush(assembliesFolders);

      expect(request.request.method).toEqual('GET');
      expect(result.length).toEqual(1);
      expect(result[0].length).toEqual(assembliesFolders.length);
    });
  });

  describe('getAssembliesGridDataSource', () => {
    it('should get assemblies list by folder id', () => {
      const assemblies: Assembly[] = <any>[
        { id: '123', path: 'Folder1' },
        { id: '1234', path: 'Folder1/Folder2' },
      ];

      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.customAssemblyURI = 'http://customassemblies.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.getAssembliesGridDataSource('folderId').subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://customassemblies.service/file/files/folderId');
      request.flush(assemblies);

      expect(request.request.method).toEqual('GET');
      expect(result.length).toEqual(1);
      expect(result[0].length).toEqual(assemblies.length);
    });
  });

  describe('getAssemblyDetails', () => {
    it('should get assembly details', () => {
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result: AssemblyDetail[] = assembliesService.getAssemblyDetails();
      expect(result.length).toEqual(10);
    });
  });

  describe('deleteAssembly', () => {
    it('should call delete', () => {
      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.customAssemblyURI = 'http://customassemblies.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.deleteAssembly('123-tt894-sjjf-3756', '123\\xxx').subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne(
        'http://customassemblies.service/file/files/delete?fileId=123-tt894-sjjf-3756&folderPath=123\\xxx'
      );
      request.flush('');

      expect(request.request.method).toEqual('DELETE');
      expect(result.length).toEqual(1);
      expect(result[0]).toEqual('');
    });
  });
});
