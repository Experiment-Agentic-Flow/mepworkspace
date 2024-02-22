import { TestBed } from '@angular/core/testing';
import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { ImageAnnotationProcessor } from './image-annotation.processor';

describe('ImageAnnotationProcessor', () => {
  let subject: ImageAnnotationProcessor;
  let mepToastService: MepToastService;
  let projectFilesFacade: ProjectFilesFacade;

  beforeEach(() => {
    projectFilesFacade = MockService(ProjectFilesFacade);
    spyOnAllFunctions(projectFilesFacade);

    mepToastService = MockService(MepToastService);
    spyOnAllFunctions(mepToastService);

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
        ImageAnnotationProcessor,
        { provide: MepToastService, useValue: mepToastService },
        { provide: ProjectFilesFacade, useValue: projectFilesFacade },
      ],
    });
    subject = TestBed.inject(ImageAnnotationProcessor);
  });

  describe('uploadFile', () => {
    [{ name: 'test-file-name.png' }, { name: 'test-file-name.PNG' }, { name: 'test-file-name.jpg' }, { name: 'test-file-name.jpeg' }].forEach(
      (fileWithAcceptedExtension) => {
        it('should upload file', async () => {
          const file = fileWithAcceptedExtension as File;
          projectFilesFacade.uploadFileToFolderByName = jasmine
            .createSpy('projectFilesFacade.uploadFileToFolderByName')
            .and.resolveTo('connect-file-id');

          await subject.uploadFile(file);

          expect(mepToastService.warning).not.toHaveBeenCalled();
          expect(projectFilesFacade.uploadFileToFolderByName).toHaveBeenCalledWith(file, subject.IMAGES_FOLDER_NAME);
        });
      }
    );

    it('should display toaster if selected files has un-accepted extension', async () => {
      const file = { name: 'test-file-name.pdf' } as File;

      await subject.uploadFile(file);

      expect(mepToastService.warning).toHaveBeenCalledOnceWith(
        'graphicalTakeoffDataAccess.uploadImagesToConnect.acceptedImageTypes'
      );
      expect(projectFilesFacade.uploadFileToFolderByName).not.toHaveBeenCalled();
    });
  });
});
