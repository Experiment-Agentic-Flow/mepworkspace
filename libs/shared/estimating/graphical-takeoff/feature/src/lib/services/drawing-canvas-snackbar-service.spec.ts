import { TestBed } from '@angular/core/testing';
import { SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SnackbarNames } from '@hcworkspace/shared/estimating/annotations/model';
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
        cancelBtnText: 'translatedCancel',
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
        cancelBtnText: 'translatedCancel',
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
        cancelBtnText: 'translatedCancel',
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

  describe('toggleAutoCountDraw', () => {
    it(`should set the autocount draw config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.AutoCountDraw,
        content: 'translatedContent',
        type: 'snack-info',
        cancelBtnText: 'translatedCancel',
      };

      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValues(
        'translatedContent',
        'translatedCancel'
      );

      service.toggleAutoCountDraw(true);

      expect(service.autoCountDrawConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual('autoCount.toast.toastContent');
      expect(translateSpy.calls.all()[1].args[0]).toEqual('autoCount.toast.cancelButton');
    });

    it(`should set the autocount draw config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      service.toggleAutoCountDraw(false);

      expect(service.autoCountDrawConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

  describe('toggleAutoCountDrawSecondary', () => {
    it(`should set the autocount draw secondary config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.AutoCountDrawSecondary,
        content: 'translatedContent',
        type: 'snack-info',
        cancelBtnText: 'translatedCancel',
      };

      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValues(
        'translatedContent',
        'translatedCancel'
      );

      service.toggleAutoCountDrawSecondary(true);

      expect(service.autoCountDrawSecondaryConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual('autoCount.toast.toastContentDefineSecondarySearchArea');
      expect(translateSpy.calls.all()[1].args[0]).toEqual('autoCount.toast.cancelButton');
    });

    it(`should set the autocount draw secondary config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      service.toggleAutoCountDrawSecondary(false);

      expect(service.autoCountDrawSecondaryConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

  describe('toggleAutoCountReview', () => {
    it(`should set the autocount review config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.AutoCountReview,
        content: 'translatedContent',
        type: 'snack-info',
        cancelBtnText: 'translatedCancel',
      };

      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValues(
        'translatedContent',
        'translatedCancel'
      );

      service.toggleAutoCountReview(true);

      expect(service.autoCountReviewConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual('autoCount.toast.contentReviewOnDrawing');
      expect(translateSpy.calls.all()[1].args[0]).toEqual('autoCount.toast.cancelButtonReviewOnDrawing');
    });

    it(`should set the autocount review config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      service.toggleAutoCountReview(false);

      expect(service.autoCountReviewConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

  describe('toggleLinkExistingTakeoff', () => {
    it(`should set the link existing takeoff config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.LinkExistingTakeoff,
        content: 'translatedContent',
        type: 'snack-info',
      };

      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValues('translatedContent');

      service.toggleLinkExistingTakeoff(true);

      expect(service.linkExistingTakeoffConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual(
        'sharedAnnotations.linkTakeoff.linkExistingTakeoffAnnotationToast'
      );
    });

    it(`should set the link existing takeoff config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      service.toggleLinkExistingTakeoff(false);

      expect(service.linkExistingTakeoffConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

  describe('toggleLinkToEstimating', () => {
    it(`should set the link takeoff to estimating config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.LinkToEstimating,
        content: 'translatedContent',
        type: 'snack-info',
      };

      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValues('translatedContent');

      service.toggleLinkToEstimating(true);

      expect(service.linkToEstimatingConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual('sharedAnnotations.linkTakeoff.linkToEstimatingToast');
    });

    it(`should set the link takeoff to estimating config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      service.toggleLinkToEstimating(false);

      expect(service.linkToEstimatingConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

  describe('toggleMultiPageRunSelect', () => {
    it(`should set the multi page run select config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.MultiPageRunSelect,
        content: 'translatedContent',
        type: 'snack-info',
        cancelBtnText: 'translatedCancel',
      };

      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValues(
        'translatedContent',
        'translatedCancel'
      );

      service.toggleMultiPageRunSelect(true);

      expect(service.multiPageRunSelectConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual('sharedAnnotations.multiPageRun.toast.toastContent');
      expect(translateSpy.calls.all()[1].args[0]).toEqual('sharedAnnotations.multiPageRun.toast.cancelButton');
    });

    it(`should set the multi page run select config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      service.toggleMultiPageRunSelect(false);

      expect(service.multiPageRunSelectConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

  describe('toggleMultiPageRunInProgress', () => {
    it(`should set the multi page run in progress config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.MultiPageRunInProgress,
        content: 'translatedContent',
        type: 'snack-info',
        cancelBtnText: 'translatedCancel',
      };

      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValues(
        'translatedContent',
        'translatedCancel'
      );

      service.toggleMultiPageRunInProgress(true);

      expect(service.multiPageRunInProgressConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual(
        'sharedAnnotations.multiPageRun.toast.multiPageRunInprogress'
      );
      expect(translateSpy.calls.all()[1].args[0]).toEqual('sharedAnnotations.multiPageRun.toast.cancelButton');
    });

    it(`should set the multi page run in progress config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      service.toggleMultiPageRunInProgress(false);

      expect(service.multiPageRunInProgressConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

  describe('toggleMultiPageRunNoScale', () => {
    it(`should set the multi page run no scale config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.MultiPageRunNoScale,
        content: 'translatedContent',
        type: 'snack-info',
        cancelBtnText: 'translatedCancel',
      };

      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValues(
        'translatedContent',
        'translatedCancel'
      );

      service.toggleMultiPageRunNoScale(true);

      expect(service.multiPageRunNoScaleConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual('sharedAnnotations.multiPageRun.toast.noScale');
      expect(translateSpy.calls.all()[1].args[0]).toEqual('sharedAnnotations.multiPageRun.toast.cancelButton');
    });

    it(`should set the multi page run no scale config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      service.toggleMultiPageRunNoScale(false);

      expect(service.multiPageRunNoScaleConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

  describe('toggleAnnotationLink', () => {
    it(`should set the annotation link config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.AnnotationLink,
        content: 'translatedContent',
        type: 'snack-info',
        okBtnText: 'translatedOk',
        cancelBtnText: 'translatedCancel',
      };

      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValues(
        'translatedContent',
        'translatedOk',
        'translatedCancel'
      );

      service.toggleAnnotationLink(true);

      expect(service.annotationLinkConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual(
        'sharedGraphicalTakeoffFeature.annotationLinkToast.toastContent'
      );
      expect(translateSpy.calls.all()[1].args[0]).toEqual(
        'sharedGraphicalTakeoffFeature.annotationLinkToast.linkButton'
      );
      expect(translateSpy.calls.all()[2].args[0]).toEqual(
        'sharedGraphicalTakeoffFeature.annotationLinkToast.cancelButton'
      );
    });

    it(`should set the annotation link config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      service.toggleAnnotationLink(false);

      expect(service.annotationLinkConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

  describe('toggleAutoRenameSelectSnapshot', () => {
    it(`should set the auto rename select snapshot config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.AutoRenameSelectSnapshot,
        content: 'translatedContent',
        type: 'snack-info',
        cancelBtnText: 'translatedCancel',
      };

      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValues(
        'translatedContent',
        'translatedCancel'
      );

      service.toggleAutoRenameSelectSnapshot(true);

      expect(service.autoRenameSelectSnapshotConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual(
        'sharedAutoRenameFeature.selectSnapshot.toast.toastContent'
      );
      expect(translateSpy.calls.all()[1].args[0]).toEqual(
        'sharedAutoRenameFeature.selectSnapshot.toast.cancelButton'
      );
    });

    it(`should set the auto rename select snapshot config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      service.toggleAutoRenameSelectSnapshot(false);

      expect(service.autoRenameSelectSnapshotConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

  describe('hideAllSnackbars', () => {
    it(`should hide all the snackbars`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const linkedViewNextSpy = spyOn(service, 'toggleLinkedViewNext');
      const annotationMergeSpy = spyOn(service, 'toggleAnnotationMerge');
      const annotationSplitSpy = spyOn(service, 'toggleAnnotationSplit');
      const autoCountDrawSpy = spyOn(service, 'toggleAutoCountDraw');
      const autoCountDrawSecondarySpy = spyOn(service, 'toggleAutoCountDrawSecondary');
      const autoCountReviewSpy = spyOn(service, 'toggleAutoCountReview');
      const linkExistingTakeoffSpy = spyOn(service, 'toggleLinkExistingTakeoff');
      const linkToEstimatingSpy = spyOn(service, 'toggleLinkToEstimating');
      const multiPageRunSelectSpy = spyOn(service, 'toggleMultiPageRunSelect');
      const multiPageRunInProgressSpy = spyOn(service, 'toggleMultiPageRunInProgress');
      const multiPageRunNoScaleSpy = spyOn(service, 'toggleMultiPageRunNoScale');
      const annotationLinkTakeoffSpy = spyOn(service, 'toggleAnnotationLink');

      service.hideAllSnackbars();

      expect(linkedViewNextSpy).toHaveBeenCalledOnceWith(false);
      expect(annotationMergeSpy).toHaveBeenCalledOnceWith(false);
      expect(annotationSplitSpy).toHaveBeenCalledOnceWith(false);
      expect(autoCountDrawSpy).toHaveBeenCalledOnceWith(false);
      expect(autoCountDrawSecondarySpy).toHaveBeenCalledOnceWith(false);
      expect(autoCountReviewSpy).toHaveBeenCalledOnceWith(false);
      expect(linkExistingTakeoffSpy).toHaveBeenCalledOnceWith(false);
      expect(linkToEstimatingSpy).toHaveBeenCalledOnceWith(false);
      expect(multiPageRunSelectSpy).toHaveBeenCalledOnceWith(false);
      expect(multiPageRunInProgressSpy).toHaveBeenCalledOnceWith(false);
      expect(multiPageRunNoScaleSpy).toHaveBeenCalledOnceWith(false);
      expect(annotationLinkTakeoffSpy).toHaveBeenCalledOnceWith(false);
    });
  });
});
