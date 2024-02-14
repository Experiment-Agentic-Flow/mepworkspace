import { TestBed } from '@angular/core/testing';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { FolderResponse, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@ngneat/transloco';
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

    projectFilesService = MockService(ProjectFilesService, {
      uploadFileToConnect: jest.fn(),
      getConnectFileId: jest.fn(),
      downloadConnectFile: jest.fn(),
      getOrCreateFolder: jest.fn(),
    });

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

      jest.spyOn(projectFilesService, 'downloadConnectFile').mockResolvedValue(Promise.resolve(new Blob()));

      const fileId = 'test-file-id';
      const result = await subject.downloadConnectFile(fileId);

      expect(result).toBeDefined();
      expect(projectFilesService.downloadConnectFile).toHaveBeenCalledWith(fileId);
    });
  });

  describe('getOrCreateLiveCountImagesFolder', () => {
    it('should get or create LiveCount Images folder and return its id', async () => {
      const projectId = 'test-project-id';
      const parentId = 'test-root-id';
      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProject$ = of({ id: projectId, rootId: parentId } as ProjectResponse);

      jest
        .spyOn(projectFilesService, 'getOrCreateFolder')
        .mockResolvedValue(Promise.resolve({ id: 'test-folder-id' } as FolderResponse));

      const subject = TestBed.inject(ProjectFilesFacade);

      const result = await subject.getOrCreateLiveCountImagesFolder();

      expect(result).toBe('test-folder-id');
      expect(projectFilesService.getOrCreateFolder).toHaveBeenCalledWith(
        subject.LIVECOUNT_IMAGES_FOLDER_NAME,
        projectId,
        parentId
      );
    });

    it('should return null and show error toast if failed to get or create LiveCount Images folder', async () => {
      const projectId = 'test-project-id';
      const parentId = 'test-root-id';

      projectsFacade.selectedProject$ = of({ id: projectId, rootId: parentId } as ProjectResponse);

      jest.spyOn(projectFilesService, 'getOrCreateFolder').mockRejectedValue(Promise.reject('test-error'));

      const subject = TestBed.inject(ProjectFilesFacade);

      const result = await subject.getOrCreateLiveCountImagesFolder();

      expect(result).toBeUndefined();
      expect(projectFilesService.getOrCreateFolder).toHaveBeenCalledWith(
        subject.LIVECOUNT_IMAGES_FOLDER_NAME,
        projectId,
        parentId
      );

      expect(mepToastService.error).toHaveBeenCalledWith(
        'projectFilesFeature.uploadImagesToConnect.toast.getOrCreateImageFolderError',
        'toastError',
        5000
      );
    });
  });
});
