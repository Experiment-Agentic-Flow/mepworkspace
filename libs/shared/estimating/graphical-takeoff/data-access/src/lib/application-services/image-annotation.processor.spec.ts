import { TestBed } from '@angular/core/testing';
import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';
import { MockService } from 'ng-mocks';
import { ImageAnnotationProcessor } from './image-annotation.processor';

describe('ImageAnnotationProcessor', () => {
  let subject: ImageAnnotationProcessor;
  let projectFilesFacade: ProjectFilesFacade;

  beforeEach(() => {
    projectFilesFacade = MockService(ProjectFilesFacade);
    spyOnAllFunctions(projectFilesFacade);

    TestBed.configureTestingModule({
      providers: [ImageAnnotationProcessor, { provide: ProjectFilesFacade, useValue: projectFilesFacade }],
    });
    subject = TestBed.inject(ImageAnnotationProcessor);
  });

  describe('uploadFile', () => {
    it('should upload file', async () => {
      const file = { name: 'test-file-name' } as File;
      projectFilesFacade.uploadFileToFolderByName = jasmine
        .createSpy('projectFilesFacade.uploadFileToFolderByName')
        .and.resolveTo('connect-file-id');

      const result = await subject.uploadFile(file);

      expect(result).toEqual('connect-file-id');
      expect(projectFilesFacade.uploadFileToFolderByName).toHaveBeenCalledWith(file, subject.IMAGES_FOLDER_NAME);
    });
  });
});
