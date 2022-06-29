import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Assembly, AssemblyFolderResponse, AssemblyItem } from '@hcworkspace/shared/assemblies/model';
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

  describe('mapAssemblyFolderResponseToAssemblyFolder', () => {
    it('should map object and set ParentId to null ', () => {
      const assemblyFolderR = {
        id: '122sd-rr-4f-wwsf-6',
        path: 'ctuiRoot/Electrical/123W',
        name: '123W'
      } as AssemblyFolderResponse;
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);
      const result = assembliesService.mapAssemblyFolderResponseToAssemblyFolder(assemblyFolderR);

      expect(result.id).toEqual(assemblyFolderR.id);
      expect(result.path).toEqual(assemblyFolderR.path);
      expect(result.folderName).toEqual('123W');
      expect(result.parentId).toBeNull();
      expect(result.hasItems).toBeTruthy();
    });

    it('should map object and set ParentId to received parameter ', () => {
      const assemblyFolderR = {
        id: '122sd-rr-4f-wwsf-6',
        path: 'ctuiRoot/Electrical/123W',
        name: '123W'
      } as AssemblyFolderResponse;
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);
      const result = assembliesService.mapAssemblyFolderResponseToAssemblyFolder(
        assemblyFolderR,
        '123-tt894-sjjf-3756'
      );

      expect(result.id).toEqual(assemblyFolderR.id);
      expect(result.path).toEqual(assemblyFolderR.path);
      expect(result.folderName).toEqual('123W');
      expect(result.parentId).toEqual('123-tt894-sjjf-3756');
      expect(result.hasItems).toBeTruthy();
    });
  });

  describe('getFoldersByParentId', () => {
    it('should get assemblies folders by parent id', () => {
      const assembliesFolders: AssemblyFolderResponse[] = [
        { id: '123', path: 'Folder1', name: 'Folder1'},
        { id: '1234', path: 'Folder1/Folder2', name: 'Folder2' },
      ] as any;

      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assetURI = 'http://asset.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.getFoldersByParentId('123-tt894-sjjf-3756').subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://asset.service/folder/folders/123-tt894-sjjf-3756');
      request.flush(assembliesFolders);

      expect(request.request.method).toEqual('GET');
      expect(result.length).toEqual(1);
      expect(result[0].length).toEqual(assembliesFolders.length);
    });
  });

  describe('getAssembliesGridDataSource', () => {
    it('should get assemblies list by folder id', () => {
      const assemblies: Assembly[] = [
        { id: '123', path: 'Folder1' } as Assembly,
        { id: '1234', path: 'Folder1/Folder2' } as Assembly,
      ];

      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assetURI = 'http://asset.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.getAssembliesGridDataSource('folderId').subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://asset.service/file/files/folderId');
      request.flush(assemblies);

      expect(request.request.method).toEqual('GET');
      expect(result.length).toEqual(1);
      expect(result[0].length).toEqual(assemblies.length);
    });
  });

  describe('getAssemblyItems', () => {
    it('should get assembly details', () => {
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result: AssemblyItem[] = assembliesService.getAssemblyItems();
      expect(result.length).toEqual(30);
    });
  });

  describe('create folder structure', () => {
    it('should create the foler structure', () => {
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.createFolderStructure().subscribe((res) => result.push(res));
      expect(result.length > 0);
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

      const request = httpTestingController.expectOne(
        'http://customassemblies.service/file/files/delete?fileId=123-tt894-sjjf-3756'
      );
      request.flush('');

      expect(request.request.method).toEqual('DELETE');
      expect(result.length).toEqual(1);
      expect(result[0]).toEqual('');
    });
  });

  describe('addNewFolder', () => {
    it('should call create folder', () => {
      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assetURI = 'http://asset.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      assembliesService.addNewFolder('new', '123').subscribe();

      const request = httpTestingController.expectOne('http://asset.service/folder/folders/create');

      expect(request.request.method).toEqual('POST');
    });

    it('should map created folder correctly', () => {
      const resultFolder: Assembly = { id: '123', path: 'new' } as Assembly;
      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assetURI = 'http://asset.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.addNewFolder('new', '123').subscribe((res) => result.push(res));;

      const request = httpTestingController.expectOne('http://asset.service/folder/folders/create');
      request.flush(resultFolder);

      expect(request.request.method).toEqual('POST');
      expect(result.length).toEqual(1);

      expect(result[0].id).toEqual(resultFolder.id);
      expect(result[0].path).toEqual(resultFolder.path);
    });
  });

  describe('deleteAssembliesFolder', () => {
    it('should call delete', () => {
      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assetURI = 'http://customassemblies.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.deleteAssembliesFolder('123-tt894-sjjf-3756').subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne(
        'http://customassemblies.service/folder/folders/delete?folderId=123-tt894-sjjf-3756'
      );
      request.flush('');

      expect(request.request.method).toEqual('DELETE');
      expect(result.length).toEqual(1);
      expect(result[0]).toEqual('');
    });
  });
});
