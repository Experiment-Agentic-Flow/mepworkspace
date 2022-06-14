import { TestBed } from '@angular/core/testing';
import { SnackbarEvents, SnackbarNames } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DrawingCompareSnackbarDefinition } from './drawing-compare-snackbar-definition';

describe('DrawingCompareSnackbarDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        DrawingCompareSnackbarDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should create', () => {
    const service: DrawingCompareSnackbarDefinition = TestBed.inject(DrawingCompareSnackbarDefinition);
    expect(service).toBeTruthy();
  });

  describe('getManualAlignStepOne', () => {
    it(`should return the config for the manual align step one snackbar`, () => {
      const expected = {
        id: SnackbarNames.ManualAlignStepOne,
        content: 'translatedContent',
        type: 'snack-info',
        icon: 'fa fa-check-circle',
        okBtn: {
          type: SnackbarEvents.ManualAlignStepOneOk,
          text: 'translatedOk',
        },
        cancelBtn: {
          type: SnackbarEvents.ManualAlignStepOneCancel,
          text: 'translatedCancel',
        },
      };
  
      const service: DrawingCompareSnackbarDefinition = TestBed.inject(DrawingCompareSnackbarDefinition);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValues(
        'translatedContent',
        'translatedOk',
        'translatedCancel'
      );
  
      const result = service.getManualAlignStepOne();
  
      expect(result).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual('sharedAnnotations.drawingCompare.firstManualAlignToastMsg');
      expect(translateSpy.calls.all()[1].args[0]).toEqual('sharedAnnotations.drawingCompare.next');
      expect(translateSpy.calls.all()[2].args[0]).toEqual('sharedAnnotations.drawingCompare.cancelButton');
    });
  });

  describe('getManualAlignStepTwo', () => {
    it(`should return the config for the manual align step two snackbar`, () => {
      const expected = {
        id: SnackbarNames.ManualAlignStepTwo,
        content: 'translatedContent',
        type: 'snack-info',
        icon: 'fa fa-check-circle',
        okBtn: {
          type: SnackbarEvents.ManualAlignStepTwoOk,
          text: 'translatedOk',
        },
        cancelBtn: {
          type: SnackbarEvents.ManualAlignStepTwoCancel,
          text: 'translatedCancel',
        },
      };
  
      const service: DrawingCompareSnackbarDefinition = TestBed.inject(DrawingCompareSnackbarDefinition);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValues(
        'translatedContent',
        'translatedOk',
        'translatedCancel'
      );
  
      const result = service.getManualAlignStepTwo();
  
      expect(result).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual('sharedAnnotations.drawingCompare.secondManualAlignToastMsg');
      expect(translateSpy.calls.all()[1].args[0]).toEqual('sharedAnnotations.drawingCompare.next');
      expect(translateSpy.calls.all()[2].args[0]).toEqual('sharedAnnotations.drawingCompare.cancelButton');
    });
  });

  describe('getAutoAlignSuccess', () => {
    it(`should return the config for the auto alignment success snackbar`, () => {
      const expected = {
        id: SnackbarNames.AutoAlignSuccess,
        content: 'translatedContent',
        type: 'snack-success',
        icon: 'fa fa-check-circle',
        okBtn: null,
        cancelBtn: null
      };
  
      const service: DrawingCompareSnackbarDefinition = TestBed.inject(DrawingCompareSnackbarDefinition);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValue('translatedContent');
  
      const result = service.getAutoAlignSuccess();
  
      expect(result).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual('sharedAnnotations.drawingCompare.autoAlignSuccessToastMsg');
    });
  });

  describe('getManualAlignSuccess', () => {
    it(`should return the config for the manual align success snackbar`, () => {
      const expected = {
        id: SnackbarNames.ManualAlignmentSuccess,
        content: 'translatedContent',
        type: 'snack-success',
        icon: 'fa fa-check-circle',
        okBtn: null,
        cancelBtn: null
      };
  
      const service: DrawingCompareSnackbarDefinition = TestBed.inject(DrawingCompareSnackbarDefinition);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValue('translatedContent');
  
      const result = service.getManualAlignSuccess();
  
      expect(result).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual('sharedAnnotations.drawingCompare.manualAlignSuccessToastMsg');
    });
  });

});
