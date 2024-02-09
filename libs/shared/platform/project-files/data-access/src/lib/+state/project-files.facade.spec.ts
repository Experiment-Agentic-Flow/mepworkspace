import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { ProjectFilesService } from '../services/project-files.service';
import { ProjectFilesFacade } from './project-files.facade';

describe('ProjectFilesFacade', () => {
  let subject: ProjectFilesFacade;
  let projectFilesService: ProjectFilesService;

  beforeEach(() => {
    projectFilesService = MockService(ProjectFilesService);

    TestBed.configureTestingModule({
      providers: [ProjectFilesFacade, { provide: ProjectFilesService, useValue: projectFilesService }],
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
});
