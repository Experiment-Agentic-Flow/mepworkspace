import { TestBed } from '@angular/core/testing';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ImageAnnotationProcessor } from './image-annotation.processor';

describe('ImageAnnotationProcessor', () => {
  let subject: ImageAnnotationProcessor;
  let annotationsFacade: AnnotationsFacade;
  let drawingsFacade: DrawingsFacade;
  let estimatesFacade: EstimatesFacade;
  let layersFacade: LayersFacade;
  let mepToastService: MepToastService;
  let projectFilesFacade: ProjectFilesFacade;
  let stylesFacade: StylesFacade;

  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);

    drawingsFacade = MockService(DrawingsFacade, {
      selectedDrawing$: of(undefined),
    });
    spyOnAllFunctions(drawingsFacade);

    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimateId$: of(undefined),
    });
    spyOnAllFunctions(estimatesFacade);

    layersFacade = MockService(LayersFacade, {
      activeLayerId$: of(undefined),
    });
    spyOnAllFunctions(layersFacade);

    mepToastService = MockService(MepToastService);
    spyOnAllFunctions(mepToastService);

    projectFilesFacade = MockService(ProjectFilesFacade);
    spyOnAllFunctions(projectFilesFacade);

    stylesFacade = MockService(StylesFacade, {
      activeStyleId$: of(undefined),
    });
    spyOnAllFunctions(stylesFacade);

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
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: LayersFacade, useValue: layersFacade },
        { provide: MepToastService, useValue: mepToastService },
        { provide: ProjectFilesFacade, useValue: projectFilesFacade },
        { provide: StylesFacade, useValue: stylesFacade },
      ],
    });
    subject = TestBed.inject(ImageAnnotationProcessor);
  });

  describe('uploadFile', () => {
    [
      { name: 'test-file-name.png' },
      { name: 'test-file-name.PNG' },
      { name: 'test-file-name.jpg' },
      { name: 'test-file-name.jpeg' },
    ].forEach((fileWithAcceptedExtension) => {
      it('should upload file', async () => {
        const file = fileWithAcceptedExtension as File;
        projectFilesFacade.uploadFileToFolderByName = jasmine
          .createSpy('projectFilesFacade.uploadFileToFolderByName')
          .and.resolveTo('connect-file-id');

        await subject.uploadFile(file);

        expect(mepToastService.warning).not.toHaveBeenCalled();
        expect(projectFilesFacade.uploadFileToFolderByName).toHaveBeenCalledWith(file, subject.IMAGES_FOLDER_NAME);
      });
    });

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
