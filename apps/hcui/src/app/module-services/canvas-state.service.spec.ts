import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { hot } from 'jasmine-marbles';
import { CanvasStateService } from './canvas-state.service';

describe('CanvasStateService', () => {
  let licenseFacade: Partial<LicenseFacade>;

  beforeEach(() => {
    licenseFacade = {};

    TestBed.configureTestingModule({
      providers: [CanvasStateService, { provide: LicenseFacade, useFactory: () => licenseFacade }],
    });
  });

  describe('newCanvasFramework$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_NewCanvasFramework: value } });
        const subject = TestBed.inject(CanvasStateService);
        expect(subject.newCanvasFramework$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('lcFeatures$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_Features: value } });
        const subject = TestBed.inject(CanvasStateService);
        expect(subject.lcFeatures$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableCopyPasteAnnotations$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_CopyPasteAnnotations: value } });
        const subject = TestBed.inject(CanvasStateService);
        expect(subject.enableCopyPasteAnnotations$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableDimensionTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_Dimension: value } });
        const subject = TestBed.inject(CanvasStateService);
        expect(subject.enableDimensionTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableHighlighterTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_Highlighter: value } });
        const subject = TestBed.inject(CanvasStateService);
        expect(subject.enableHighlighterTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableRectangularWorkspaceTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_RectangularWorkspace: value } });
        const subject = TestBed.inject(CanvasStateService);
        expect(subject.enableRectangularWorkspaceTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
