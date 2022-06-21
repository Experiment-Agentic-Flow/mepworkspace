import { TestBed } from '@angular/core/testing';
import { SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SnackbarNames } from '@hcworkspace/shared/annotations/model';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DrawingCanvasSnackbarService } from './drawing-canvas-snackbar-service';

describe('DrawingCanvasSnackbarService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        DrawingCanvasSnackbarService,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should create', () => {
    const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
    expect(service).toBeTruthy();
  });

  describe('toggleLinkedViewNext', () => {
    it(`should set the linked view next config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.LinkedViewNextStep,
        content: 'translatedContent',
        type: 'snack-info',
        okBtnText: 'translatedOk',
        cancelBtnText: 'translatedCancel'
      };
  
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValues(
        'translatedContent',
        'translatedOk',
        'translatedCancel'
      );
  
      service.toggleLinkedViewNext(true);
  
      expect(service.linkedViewNextConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual('linkedView.nextStepToast.content');
      expect(translateSpy.calls.all()[1].args[0]).toEqual('linkedView.nextStepToast.nextButton');
      expect(translateSpy.calls.all()[2].args[0]).toEqual('linkedView.nextStepToast.cancelButton');
    });

    it(`should set the linked view next config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
  
      service.toggleLinkedViewNext(false);
  
      expect(service.linkedViewNextConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

  describe('toggleAnnotationMerge', () => {
    it(`should set the merge config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.AnnotationMerge,
        content: 'translatedContent',
        type: 'snack-info',
        cancelBtnText: 'translatedCancel'
      };

      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValues(
        'translatedContent',
        'translatedCancel'
      );

      service.toggleAnnotationMerge(true);

      expect(service.annotationMergeConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual('graphicalTakeoff.annotationMergeToast.toastContent');
      expect(translateSpy.calls.all()[1].args[0]).toEqual('graphicalTakeoff.annotationMergeToast.cancelButton');
    });

    it(`should set the merge config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
  
      service.toggleAnnotationMerge(false);
  
      expect(service.annotationMergeConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    }); 
  });

  describe('toggleAnnotationSplit', () => {
    it(`should set the split config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.AnnotationSplit,
        content: 'translatedContent',
        type: 'snack-info',
        cancelBtnText: 'translatedCancel'
      };

      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValues(
        'translatedContent',
        'translatedCancel'
      );

      service.toggleAnnotationSplit(true);

      expect(service.annotationSplitConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual('graphicalTakeoff.annotationSplitToast.toastContent');
      expect(translateSpy.calls.all()[1].args[0]).toEqual('graphicalTakeoff.annotationSplitToast.cancelButton');
    });

    it(`should set the split config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
  
      service.toggleAnnotationSplit(false);
  
      expect(service.annotationSplitConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    }); 
  });

  describe('hideAllSnackbars', () => {
    it(`should hide all the snackbars`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const linkedViewNextSpy = spyOn(service, 'toggleLinkedViewNext');
      const annotationMergeSpy = spyOn(service, 'toggleAnnotationMerge');
      const annotationSplitSpy = spyOn(service, 'toggleAnnotationSplit');

      service.hideAllSnackbars();

      expect(linkedViewNextSpy).toHaveBeenCalledWith(false);
      expect(annotationMergeSpy).toHaveBeenCalledWith(false);
      expect(annotationSplitSpy).toHaveBeenCalledWith(false);
    });
  });
});