import { TestBed } from '@angular/core/testing';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { FolderResponse, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ProjectFilesService } from '../services/project-files.service';
import { ProjectFilesFacade } from './project-files.facade';

describe('ProjectFilesFacade', () => {
  let subject: ProjectFilesFacade;
  let mepToastService: MepToastService;
  let projectFilesService: ProjectFilesService;
  let projectsFacade: ProjectsFacade;

  beforeEach(() => {
    mepToastService = MockService(MepToastService, {
      error: jest.fn(),
    });

    projectsFacade = MockService(ProjectsFacade, {
      selectedProject$: EMPTY,
    });

    projectFilesService = MockService(ProjectFilesService);
    spyOnAllFunctions(projectFilesService);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        ProjectFilesFacade,
        { provide: ProjectFilesService, useValue: projectFilesService },
        { provide: ProjectsFacade, useValue: projectsFacade },
        { provide: MepToastService, useValue: mepToastService },
      ],
    });
    subject = TestBed.inject(ProjectFilesFacade);
  });

  describe('uploadFileToConnect', () => {
    it('should upload file to Trimble Connect and return the file id based on upload id', async () => {
      const subject = TestBed.inject(ProjectFilesFacade);

      jest.spyOn(projectFilesService, 'uploadFileToConnect').mockResolvedValue(Promise.resolve('test-upload-id'));
      jest.spyOn(projectFilesService, 'getConnectFileId').mockResolvedValue(Promise.resolve({ fileId: 'file-id' }));

      const file = { name: 'test-file-name' } as File;
      const rootId = 'test-root-id';
      const result = await subject.uploadFileToConnect(file, rootId);

      expect(result?.connectFileIdPromise).toBeDefined();
      const connectFileId = await result.connectFileIdPromise;
      expect(connectFileId).toBe('file-id');

      expect(projectFilesService.uploadFileToConnect).toHaveBeenCalledWith(file, rootId);
      expect(projectFilesService.getConnectFileId).toHaveBeenCalledWith('test-upload-id');
    });
  });

  describe('downloadConnectFile', () => {
    it('should download file from Trimble Connect based on file id', async () => {
      const subject = TestBed.inject(ProjectFilesFacade);

      const response = new Blob();
      jest.spyOn(projectFilesService, 'downloadConnectFile').mockResolvedValue(response);

      const fileId = 'test-file-id';
      const result = await subject.downloadConnectFile(fileId);

      expect(result).toBe(response);
      expect(projectFilesService.downloadConnectFile).toHaveBeenCalledWith(fileId);
    });
  });

  describe('getConnectFileDownloadUrl', () => {
    it('should get Trimble Connect file download url', async () => {
      const subject = TestBed.inject(ProjectFilesFacade);

      const response = { id: 'test-file-id', versionId: 'test-version-id', url: 'test-url' };
      jest.spyOn(projectFilesService, 'getConnectFileDownloadUrl').mockResolvedValue(response);

      const fileId = 'test-file-id';
      const result = await subject.getConnectFileDownloadUrl(fileId);

      expect(result).toBe(response);
      expect(projectFilesService.getConnectFileDownloadUrl).toHaveBeenCalledWith(fileId);
    });
  });

  describe('uploadFileToFolderByName', () => {
    it('should get or create Images folder and upload file to it', async () => {
      const file = { name: 'test-file-name' } as File;
      const folderName = 'test-folder-name';
      const projectId = 'test-project-id';
      const parentId = 'test-root-id';
      projectsFacade.selectedProject$ = of({ id: projectId, rootId: parentId } as ProjectResponse);
      jest
        .spyOn(projectFilesService, 'getOrCreateFolder')
        .mockResolvedValue(Promise.resolve({ id: 'test-folder-id' } as FolderResponse));
      jest.spyOn(projectFilesService, 'uploadFileToConnect').mockResolvedValue(Promise.resolve('test-upload-id'));
      jest
        .spyOn(projectFilesService, 'getConnectFileId')
        .mockResolvedValue(Promise.resolve({ fileId: 'test-file-id' }));

      const result = await subject.uploadFileToFolderByName(file, folderName);

      expect(result).toBe('test-file-id');
      expect(projectFilesService.getOrCreateFolder).toHaveBeenCalledWith(folderName, projectId, parentId);
      expect(projectFilesService.uploadFileToConnect).toHaveBeenCalledWith(file, 'test-folder-id');
      expect(projectFilesService.getConnectFileId).toHaveBeenCalledWith('test-upload-id');
    });

    it('should do nothing if folder is not found or created successfully', async () => {
      const file = { name: 'test-file-name' } as File;
      const folderName = 'test-folder-name';
      const projectId = 'test-project-id';
      const parentId = 'test-root-id';
      projectsFacade.selectedProject$ = of({ id: projectId, rootId: parentId } as ProjectResponse);
      jest.spyOn(projectFilesService, 'getOrCreateFolder').mockRejectedValue(Promise.reject('test-error'));
      jest.spyOn(projectFilesService, 'uploadFileToConnect').mockResolvedValue(Promise.resolve('test-upload-id'));
      jest
        .spyOn(projectFilesService, 'getConnectFileId')
        .mockResolvedValue(Promise.resolve({ fileId: 'test-file-id' }));

      const result = await subject.uploadFileToFolderByName(file, folderName);

      expect(result).not.toBe('test-file-id');
      expect(projectFilesService.getOrCreateFolder).toHaveBeenCalledWith(folderName, projectId, parentId);
      expect(projectFilesService.uploadFileToConnect).not.toHaveBeenCalled();
      expect(projectFilesService.getConnectFileId).not.toHaveBeenCalled();
    });
  });

  describe('getOrCreateFolder', () => {
    it('should get or create Images folder and return its id', async () => {
      const folderName = 'test-folder-name';
      const projectId = 'test-project-id';
      const parentId = 'test-root-id';
      projectsFacade.selectedProject$ = of({ id: projectId, rootId: parentId } as ProjectResponse);

      jest
        .spyOn(projectFilesService, 'getOrCreateFolder')
        .mockResolvedValue(Promise.resolve({ id: 'test-folder-id' } as FolderResponse));

      const subject = TestBed.inject(ProjectFilesFacade);

      const result = await subject.getOrCreateFolder(folderName);

      expect(result).toBe('test-folder-id');
      expect(projectFilesService.getOrCreateFolder).toHaveBeenCalledWith(folderName, projectId, parentId);
    });

    it('should return null and show error toast if failed to get or create Images folder', async () => {
      const folderName = 'test-folder-name';
      const projectId = 'test-project-id';
      const parentId = 'test-root-id';

      projectsFacade.selectedProject$ = of({ id: projectId, rootId: parentId } as ProjectResponse);

      jest.spyOn(projectFilesService, 'getOrCreateFolder').mockRejectedValue(Promise.reject('test-error'));

      const subject = TestBed.inject(ProjectFilesFacade);

      const result = await subject.getOrCreateFolder(folderName);

      expect(result).toBeUndefined();
      expect(projectFilesService.getOrCreateFolder).toHaveBeenCalledWith(folderName, projectId, parentId);
      expect(mepToastService.error).toHaveBeenCalledWith(
        'projectFilesFeature.uploadImagesToConnect.toast.getOrCreateImageFolderError',
        'toastError',
        5000
      );
    });
  });

  describe('renameFileInConnect', () => {
    it('should rename file in Trimble Connect based on file id and new file name', async () => {
      const subject = TestBed.inject(ProjectFilesFacade);
      const response = { id: 'test-file-id', name: 'new-file-name' };
      jest.spyOn(projectFilesService, 'renameFileInConnect').mockResolvedValue(response);

      const fileId = 'test-file-id';
      const newFileName = 'new-file-name';
      const result = await subject.renameFileInConnect(fileId, newFileName);
      expect(result).toBe(response);
      expect(projectFilesService.renameFileInConnect).toHaveBeenCalledWith(fileId, newFileName);
    });
  });
});
