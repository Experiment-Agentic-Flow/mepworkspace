import { TestBed } from '@angular/core/testing';
import { SnackbarNames } from '@hcworkspace/shared/estimating/annotations/model';
import { SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DrawingCanvasSnackbarService } from './drawing-canvas-snackbar-service';

describe('DrawingCanvasSnackbarService', () => {
  beforeEach(() => {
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
      providers: [DrawingCanvasSnackbarService],
    });
  });

  it('should create', () => {
    const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
    expect(service).toBeTruthy();
  });

  describe('toggleLinkedViewSecond', () => {
    it(`should set the linked view next config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.LinkedViewSecondStep,
        content: 'translatedContent',
        type: 'snack-info',
        okBtnText: 'translatedOk',
        cancelBtnText: 'translatedCancel',
      };

      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest
        .spyOn(translateService, 'translate')
        .mockReturnValueOnce('translatedContent')
        .mockReturnValueOnce('translatedOk')
        .mockReturnValueOnce('translatedCancel');

      service.toggleLinkedViewSecond(true);

      expect(service.linkedViewSecondConfig).toEqual(expected);
      expect(translateSpy.mock.calls[0][0]).toEqual(
        'sharedGraphicalTakeoffFeature.linkedView.secondStepInstructions.content'
      );
      expect(translateSpy.mock.calls[1][0]).toEqual(
        'sharedGraphicalTakeoffFeature.linkedView.secondStepInstructions.nextButton'
      );
      expect(translateSpy.mock.calls[2][0]).toEqual(
        'sharedGraphicalTakeoffFeature.linkedView.secondStepInstructions.cancelButton'
      );
    });

    it(`should set the linked view next config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');

      service.toggleLinkedViewSecond(false);

      expect(service.linkedViewSecondConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

  describe('toggleLinkedViewFirst', () => {
    it(`should set the linked view next config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.LinkedViewFirstStep,
        content: 'translatedContent',
        type: 'snack-info',
        cancelBtnText: 'translatedCancel',
      };

      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest
        .spyOn(translateService, 'translate')
        .mockReturnValueOnce('translatedContent')
        .mockReturnValueOnce('translatedCancel');

      service.toggleLinkedViewFirst(true);

      expect(service.linkedViewFirstConfig).toEqual(expected);
      expect(translateSpy.mock.calls[0][0]).toEqual(
        'sharedGraphicalTakeoffFeature.linkedView.firstStepInstructions.content'
      );
      expect(translateSpy.mock.calls[1][0]).toEqual(
        'sharedGraphicalTakeoffFeature.linkedView.firstStepInstructions.cancelButton'
      );
    });

    it(`should set the linked view next config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');

      service.toggleLinkedViewSecond(false);

      expect(service.linkedViewSecondConfig).toBeNull();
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
      const translateSpy = jest
        .spyOn(translateService, 'translate')
        .mockReturnValueOnce('translatedContent')
        .mockReturnValueOnce('translatedCancel');

      service.toggleAnnotationMerge(true);

      expect(service.annotationMergeConfig).toEqual(expected);
      expect(translateSpy.mock.calls[0][0]).toEqual('graphicalTakeoff.annotationMergeToast.toastContent');
      expect(translateSpy.mock.calls[1][0]).toEqual('graphicalTakeoff.annotationMergeToast.cancelButton');
    });

    it(`should set the merge config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');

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
      const translateSpy = jest
        .spyOn(translateService, 'translate')
        .mockReturnValueOnce('translatedContent')
        .mockReturnValueOnce('translatedCancel');

      service.toggleAnnotationSplit(true);

      expect(service.annotationSplitConfig).toEqual(expected);
      expect(translateSpy.mock.calls[0][0]).toEqual('graphicalTakeoff.annotationSplitToast.toastContent');
      expect(translateSpy.mock.calls[1][0]).toEqual('graphicalTakeoff.annotationSplitToast.cancelButton');
    });

    it(`should set the split config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');

      service.toggleAnnotationSplit(false);

      expect(service.annotationSplitConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

  describe('setDrawNewAnnotationAndCommit', () => {
    it(`should set the draw new annotation and commit config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.DrawNewAnnotationAndCommit,
        content: 'translatedContent',
        type: 'snack-info',
        cancelBtnText: 'translatedContent',
      };

      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate').mockReturnValue('translatedContent');

      service.setDrawNewAnnotationAndCommit(true);

      expect(service.drawNewAnnotationAndCommitConfig).toEqual(expected);
      expect(translateSpy.mock.calls[0][0]).toEqual('sharedAnnotations.linkTakeoff.drawNewAnnotationAndCommit');
    });

    it(`should set the draw new annotation and commit config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');

      service.setDrawNewAnnotationAndCommit(false);

      expect(service.drawNewAnnotationAndCommitConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

  describe('setLinkToEstimating', () => {
    it(`should set the link takeoff to estimating config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.LinkToEstimating,
        content: 'translatedContent',
        type: 'snack-info',
        cancelBtnText: 'translatedContent',
      };

      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate').mockReturnValue('translatedContent');

      service.setLinkToEstimating(true);

      expect(service.linkToEstimatingConfig).toEqual(expected);
      expect(translateSpy.mock.calls[0][0]).toEqual('sharedAnnotations.linkTakeoff.linkToEstimatingToast');
    });

    it(`should set the link takeoff to estimating config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');

      service.setLinkToEstimating(false);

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
      const translateSpy = jest
        .spyOn(translateService, 'translate')
        .mockReturnValueOnce('translatedContent')
        .mockReturnValueOnce('translatedCancel');

      service.toggleMultiPageRunSelect(true);

      expect(service.multiPageRunSelectConfig).toEqual(expected);
      expect(translateSpy.mock.calls[0][0]).toEqual('sharedAnnotations.multiPageRun.toast.toastContent');
      expect(translateSpy.mock.calls[1][0]).toEqual('sharedAnnotations.multiPageRun.toast.cancelButton');
    });

    it(`should set the multi page run select config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');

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
      const translateSpy = jest
        .spyOn(translateService, 'translate')
        .mockReturnValueOnce('translatedContent')
        .mockReturnValueOnce('translatedCancel');

      service.toggleMultiPageRunInProgress(true);

      expect(service.multiPageRunInProgressConfig).toEqual(expected);
      expect(translateSpy.mock.calls[0][0]).toEqual('sharedAnnotations.multiPageRun.toast.multiPageRunInprogress');
      expect(translateSpy.mock.calls[1][0]).toEqual('sharedAnnotations.multiPageRun.toast.cancelButton');
    });

    it(`should set the multi page run in progress config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');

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
      const translateSpy = jest
        .spyOn(translateService, 'translate')
        .mockReturnValueOnce('translatedContent')
        .mockReturnValueOnce('translatedCancel');

      service.toggleMultiPageRunNoScale(true);

      expect(service.multiPageRunNoScaleConfig).toEqual(expected);
      expect(translateSpy.mock.calls[0][0]).toEqual('sharedAnnotations.multiPageRun.toast.noScale');
      expect(translateSpy.mock.calls[1][0]).toEqual('sharedAnnotations.multiPageRun.toast.cancelButton');
    });

    it(`should set the multi page run no scale config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');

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
      const translateSpy = jest
        .spyOn(translateService, 'translate')
        .mockReturnValueOnce('translatedContent')
        .mockReturnValueOnce('translatedOk')
        .mockReturnValueOnce('translatedCancel');

      service.toggleAnnotationLink(true);

      expect(service.annotationLinkConfig).toEqual(expected);
      expect(translateSpy.mock.calls[0][0]).toEqual('sharedGraphicalTakeoffFeature.annotationLinkToast.toastContent');
      expect(translateSpy.mock.calls[1][0]).toEqual('sharedGraphicalTakeoffFeature.annotationLinkToast.linkButton');
      expect(translateSpy.mock.calls[2][0]).toEqual('sharedGraphicalTakeoffFeature.annotationLinkToast.cancelButton');
    });

    it(`should set the annotation link config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');

      service.toggleAnnotationLink(false);

      expect(service.annotationLinkConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

  describe('hideAllSnackbars', () => {
    it(`should hide all the snackbars`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const linkedViewFirstSpy = jest.spyOn(service, 'toggleLinkedViewFirst');
      const linkedViewSecondSpy = jest.spyOn(service, 'toggleLinkedViewSecond');
      const annotationMergeSpy = jest.spyOn(service, 'toggleAnnotationMerge');
      const annotationSplitSpy = jest.spyOn(service, 'toggleAnnotationSplit');
      const setDrawNewAnnotationAndCommitSpy = jest.spyOn(service, 'setDrawNewAnnotationAndCommit');
      const linkToEstimatingSpy = jest.spyOn(service, 'setLinkToEstimating');
      const multiPageRunSelectSpy = jest.spyOn(service, 'toggleMultiPageRunSelect');
      const multiPageRunInProgressSpy = jest.spyOn(service, 'toggleMultiPageRunInProgress');
      const multiPageRunNoScaleSpy = jest.spyOn(service, 'toggleMultiPageRunNoScale');
      const annotationLinkTakeoffSpy = jest.spyOn(service, 'toggleAnnotationLink');

      service.hideAllSnackbars();

      expect(linkedViewFirstSpy).toHaveBeenCalledExactlyOnceWith(false);
      expect(linkedViewSecondSpy).toHaveBeenCalledExactlyOnceWith(false);
      expect(annotationMergeSpy).toHaveBeenCalledExactlyOnceWith(false);
      expect(annotationSplitSpy).toHaveBeenCalledExactlyOnceWith(false);
      expect(setDrawNewAnnotationAndCommitSpy).toHaveBeenCalledExactlyOnceWith(false);
      expect(linkToEstimatingSpy).toHaveBeenCalledExactlyOnceWith(false);
      expect(multiPageRunSelectSpy).toHaveBeenCalledExactlyOnceWith(false);
      expect(multiPageRunInProgressSpy).toHaveBeenCalledExactlyOnceWith(false);
      expect(multiPageRunNoScaleSpy).toHaveBeenCalledExactlyOnceWith(false);
      expect(annotationLinkTakeoffSpy).toHaveBeenCalledExactlyOnceWith(false);
    });
  });

  describe('toggleManageSymbolPoints', () => {
    it(`should set the manage symbol points config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.ManageSymbolPoints,
        content: 'translatedContent',
        type: 'snack-info',
        cancelBtnText: 'translatedCancel',
      };

      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest
        .spyOn(translateService, 'translate')
        .mockReturnValueOnce('translatedContent')
        .mockReturnValueOnce('translatedCancel');

      service.toggleManageSymbolPoints(true);

      expect(service.manageSymbolPointsConfig).toEqual(expected);
      expect(translateSpy.mock.calls[0][0]).toEqual('symbolPoints.toast.drawCustomSymbolPointToastContent');
      expect(translateSpy.mock.calls[1][0]).toEqual('symbolPoints.toast.cancelButton');
    });

    it(`should set the manage symbol points config to null if argument is false`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');

      service.toggleManageSymbolPoints(false);

      expect(service.manageSymbolPointsConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });
});
