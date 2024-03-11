import { TestBed } from '@angular/core/testing';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroupType,
  AnnotationType,
  LATEST_ANNOTATION_VERSION,
} from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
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
      selectedDrawing$: of({ id: 'test-drawing-id' } as Drawing),
    });
    spyOnAllFunctions(drawingsFacade);

    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimateId$: of('test-estimate-id'),
    });
    spyOnAllFunctions(estimatesFacade);

    layersFacade = MockService(LayersFacade, {
      activeLayerId$: of('test-layer-id'),
    });
    spyOnAllFunctions(layersFacade);

    mepToastService = MockService(MepToastService);
    spyOnAllFunctions(mepToastService);

    projectFilesFacade = MockService(ProjectFilesFacade);
    spyOnAllFunctions(projectFilesFacade);

    stylesFacade = MockService(StylesFacade, {
      activeStyleId$: of('test-style-id'),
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

  describe('createImageAnnotation', () => {
    [
      { name: 'test-file-name.png' },
      { name: 'test-file-name.PNG' },
      { name: 'test-file-name.jpg' },
      { name: 'test-file-name.jpeg' },
    ].forEach((fileWithAcceptedExtension) => {
      it(`should upload file if extension is accepted (${fileWithAcceptedExtension.name})`, async () => {
        const clock = jasmine.clock();
        const baseTime = new Date();
        clock.mockDate(baseTime);

        const file = fileWithAcceptedExtension as File;
        projectFilesFacade.uploadFileToFolderByName = jasmine
          .createSpy('projectFilesFacade.uploadFileToFolderByName')
          .and.resolveTo('connect-file-id');

        await subject.createImageAnnotation(file);

        expect(mepToastService.warning).not.toHaveBeenCalled();
        expect(projectFilesFacade.uploadFileToFolderByName).toHaveBeenCalledTimes(1);

        const uploadFileToFolderByNameArgs = (
          projectFilesFacade.uploadFileToFolderByName as jasmine.Spy
        ).calls.mostRecent().args;
        expect(uploadFileToFolderByNameArgs.length).toBe(2);

        const fileArg = uploadFileToFolderByNameArgs[0];
        expect(fileArg).toBeInstanceOf(File);

        const imageFileName =
          file.name.substring(0, file.name.lastIndexOf('.')) +
          ' ' +
          baseTime.getTime() +
          file.name.substring(file.name.lastIndexOf('.'));

        expect(fileArg.name).toEqual(imageFileName);

        const folderArg = uploadFileToFolderByNameArgs[1];
        expect(folderArg).toEqual(subject.IMAGES_FOLDER_NAME);
      });
    });

    it('should display toaster if selected files has un-accepted extension', async () => {
      const file = { name: 'test-file-name.pdf' } as File;

      await subject.createImageAnnotation(file);

      expect(mepToastService.warning).toHaveBeenCalledOnceWith(
        'graphicalTakeoffDataAccess.uploadImagesToConnect.acceptedImageTypes'
      );
      expect(projectFilesFacade.uploadFileToFolderByName).not.toHaveBeenCalled();
    });

    it('should NOT save annotation if upload failed', async () => {
      const file = { name: 'test-file-name.png' } as File;
      projectFilesFacade.uploadFileToFolderByName = jasmine
        .createSpy('projectFilesFacade.uploadFileToFolderByName')
        .and.resolveTo(undefined);

      await subject.createImageAnnotation(file);

      expect(annotationsFacade.saveNonTakeoffAnnotations).not.toHaveBeenCalled();
    });

    it('should save annotation after uploading the file successfully', async () => {
      const file = { name: 'test-file-name.png' } as File;
      projectFilesFacade.uploadFileToFolderByName = jasmine
        .createSpy('projectFilesFacade.uploadFileToFolderByName')
        .and.resolveTo('connect-file-id');

      await subject.createImageAnnotation(file);

      expect(annotationsFacade.saveNonTakeoffAnnotations).toHaveBeenCalledOnceWith({
        drawingId: 'test-drawing-id',
        estimateId: 'test-estimate-id',
        estimateLineItemId: null,
        id: jasmine.any(String),
        annotations: [
          {
            connectFileId: 'connect-file-id',
            drawingId: 'test-drawing-id',
            groupId: jasmine.any(String),
            groupType: AnnotationGroupType.image,
            hidden: false,
            id: jasmine.any(String),
            layerId: 'test-layer-id',
            left: 0,
            locked: false,
            opacity: 1,
            originX: 'center',
            originY: 'center',
            scaleX: 1,
            scaleY: 1,
            strokeWidth: 0,
            styleId: 'test-style-id',
            top: 0,
            type: AnnotationType.connectImage,
            version: LATEST_ANNOTATION_VERSION,
            visible: true,
          },
        ],
      });
    });
  });
});
