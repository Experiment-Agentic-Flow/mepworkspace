import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import {
  Assembly,
  AssemblyFolder,
  AssemblyFolderResponse,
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

  describe('mapAssemblyFolderResponseToAssemblyFolder', () => {
    it('should map object and set ParentId to null ', () => {
      const assemblyFolderR = {
        id: '122sd-rr-4f-wwsf-6',
        path: 'ctuiRoot/Electrical/123W',
        name: '123W',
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
        name: '123W',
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
        { id: '123', path: 'Folder1', name: 'Folder1' },
        { id: '1234', path: 'Folder1/Folder2', name: 'Folder2' },
      ];

      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assetURI = 'http://asset.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.getFoldersByParentId('123-tt894-sjjf-3756').subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://asset.service/folders/123-tt894-sjjf-3756');
      request.flush(assembliesFolders);

      expect(request.request.method).toEqual('GET');
      expect(result.length).toEqual(1);
      expect(result[0].length).toEqual(assembliesFolders.length);
    });
  });

  describe('getAssemblies', () => {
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
      assembliesService.getAssemblies('folderId').subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://asset.service/files/folder/folderId');
      request.flush(assemblies);

      expect(request.request.method).toEqual('GET');
      expect(result.length).toEqual(1);
      expect(result[0].length).toEqual(assemblies.length);
    });
  });

  describe('create folder structure', () => {
    it('should create the subFolders', (done) => {
      const expected: AssemblyFolder[] = [
        {
          id: '1',
          parentId: null,
          folderName: DiscriminatorIndustry.Electrical,
          path: 'customerId/assemblies',
          hasItems: true,
        },
        {
          id: '2',
          parentId: null,
          folderName: DiscriminatorIndustry.Mechanical,
          path: 'customerId/assemblies',
          hasItems: true,
        },
        {
          id: '3',
          parentId: null,
          folderName: DiscriminatorIndustry.HVAC,
          path: 'customerId/assemblies',
          hasItems: true,
        },
      ];
      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assetURI = 'http://asset.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      assembliesService.createFolderStructure().subscribe((result) => {
        expect(result).toBeTruthy();
        expect(result.length).toEqual(3);
        done();
      });

      const request = httpTestingController.expectOne('http://asset.service/folders/create-structure');

      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual({
        subFolders: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.HVAC],
      });
      request.flush(expected);
    });
  });

  describe('getRootFolders', () => {
    it('should get root folders', (done) => {
      const expected: AssemblyFolder[] = [
        {
          id: '1',
          parentId: null,
          folderName: DiscriminatorIndustry.Electrical,
          path: 'customerId/assemblies',
          hasItems: true,
        },
        {
          id: '2',
          parentId: null,
          folderName: DiscriminatorIndustry.Mechanical,
          path: 'customerId/assemblies',
          hasItems: true,
        },
        {
          id: '3',
          parentId: null,
          folderName: DiscriminatorIndustry.HVAC,
          path: 'customerId/assemblies',
          hasItems: true,
        },
      ];
      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assetURI = 'http://asset.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);
      
      const expectedUrl = `${config.assetURI}/folders/root-folders`;
      const expectedUrlWithParams = `${expectedUrl}?SubFolders=Electrical&SubFolders=Mechanical&SubFolders=HVAC`;

      assembliesService.getRootFolders().subscribe((result) => {
        expect(result).toBeTruthy();
        expect(result.length).toEqual(3);
        done();
      });

      const testRequest = httpTestingController.expectOne(expectedUrlWithParams);
      testRequest.flush(expected);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
      expect(testRequest.request.urlWithParams).toEqual(expectedUrlWithParams);
      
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

  describe('addNewFolder', () => {
    it('should call create folder', () => {
      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assetURI = 'http://asset.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      assembliesService.addNewFolder('new', '123').subscribe();

      const request = httpTestingController.expectOne('http://asset.service/folders');

      expect(request.request.method).toEqual('POST');
    });

    it('should map created folder correctly', () => {
      const resultFolder: Assembly = { id: '123', path: 'new' } as Assembly;
      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assetURI = 'http://asset.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.addNewFolder('new', '123').subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://asset.service/folders');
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
        'http://customassemblies.service/folders?folderId=123-tt894-sjjf-3756'
      );
      request.flush('');

      expect(request.request.method).toEqual('DELETE');
      expect(result.length).toEqual(1);
      expect(result[0]).toEqual('');
    });
  });

  describe('editFolder', () => {
    it('should corectly rename the folder', () => {
      const editedFolder = {
        id: '123-tt894-sjjf-3756',
        path: 'path',
        name: 'new name',
        parentId: null,
      };
      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assetURI = 'http://asset.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.editFolder('123-tt894-sjjf-3756', 'new name', 'id').subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://asset.service/folders/rename');
      request.flush(editedFolder);

      expect(request.request.method).toEqual('PUT');
      expect(result.length).toEqual(1);
      expect(result[0].id).toEqual(editedFolder.id);
      expect(result[0].path).toEqual(editedFolder.path);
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

  describe('moveFolder', () => {
    it('should move the folder', () => {
      const movedFolder = {
        id: '123-tt894-sjjf-3756',
        path: 'path',
        name: 'name',
        parentId: 'id',
      };
      const config: AssembliesConfig = TestBed.inject(AssembliesConfig);
      config.assetURI = 'http://asset.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const assembliesService: AssembliesService = TestBed.inject(AssembliesService);

      const result = [];
      assembliesService.moveFolder('123-tt894-sjjf-3756', 'name', 'id').subscribe((res) => result.push(res));

      const request = httpTestingController.expectOne('http://asset.service/folders/move');
      request.flush(movedFolder);

      expect(request.request.method).toEqual('PUT');
      expect(result.length).toEqual(1);
      expect(result[0].id).toEqual(movedFolder.id);
      expect(result[0].folderName).toEqual(movedFolder.name);
      expect(result[0].parentId).toEqual(movedFolder.parentId);
    });
  });
});
