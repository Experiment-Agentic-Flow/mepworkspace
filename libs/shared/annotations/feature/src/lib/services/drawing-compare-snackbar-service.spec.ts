import { TestBed } from '@angular/core/testing';
import { SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SnackbarNames } from '@hcworkspace/shared/annotations/model';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DrawingCompareSnackbarService } from './drawing-compare-snackbar-service';

describe('DrawingCompareSnackbarService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        DrawingCompareSnackbarService,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should create', () => {
    const service: DrawingCompareSnackbarService = TestBed.inject(DrawingCompareSnackbarService);
    expect(service).toBeTruthy();
  });

  describe('toggleManualAlignStepOne', () => {
    it(`should set the manual align step one config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.ManualAlignStepOne,
        content: 'translatedContent',
        type: 'snack-info',
        icon: 'fa fa-check-circle',
        okBtnText: 'translatedOk',
        cancelBtnText: 'translatedCancel'
      };
  
      const service: DrawingCompareSnackbarService = TestBed.inject(DrawingCompareSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValues(
        'translatedContent',
        'translatedOk',
        'translatedCancel'
      );
  
      service.toggleManualAlignStepOne(true);
  
      expect(service.manualAlignStepOneConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual('sharedAnnotations.drawingCompare.firstManualAlignToastMsg');
      expect(translateSpy.calls.all()[1].args[0]).toEqual('sharedAnnotations.drawingCompare.next');
      expect(translateSpy.calls.all()[2].args[0]).toEqual('sharedAnnotations.drawingCompare.cancelButton');
    });

    it(`should set the manual align step one config to null if argument is false`, () => {
      const service: DrawingCompareSnackbarService = TestBed.inject(DrawingCompareSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
  
      service.toggleManualAlignStepOne(false);
  
      expect(service.manualAlignStepOneConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

  describe('toggleManualAlignStepTwo', () => {
    it(`should set the manual align step two config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.ManualAlignStepTwo,
        content: 'translatedContent',
        type: 'snack-info',
        icon: 'fa fa-check-circle',
        okBtnText: 'translatedOk',
        cancelBtnText: 'translatedCancel'
      };
  
      const service: DrawingCompareSnackbarService = TestBed.inject(DrawingCompareSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValues(
        'translatedContent',
        'translatedOk',
        'translatedCancel'
      );
  
      service.toggleManualAlignStepTwo(true);
  
      expect(service.manualAlignStepTwoConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual('sharedAnnotations.drawingCompare.secondManualAlignToastMsg');
      expect(translateSpy.calls.all()[1].args[0]).toEqual('sharedAnnotations.drawingCompare.next');
      expect(translateSpy.calls.all()[2].args[0]).toEqual('sharedAnnotations.drawingCompare.cancelButton');
    });

    it(`should set the manual align step two config to null if argument is false`, () => {
      const service: DrawingCompareSnackbarService = TestBed.inject(DrawingCompareSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
  
      service.toggleManualAlignStepTwo(false);
  
      expect(service.manualAlignStepTwoConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

  describe('toggleAutoAlignSuccess', () => {
    it(`should set the auto alignment success config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.AutoAlignSuccess,
        content: 'translatedContent',
        type: 'snack-success',
        icon: 'fa fa-check-circle'
      };
  
      const service: DrawingCompareSnackbarService = TestBed.inject(DrawingCompareSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValue('translatedContent');
  
      service.toggleAutoAlignSuccess(true);
  
      expect(service.autoAlignSuccessConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual('sharedAnnotations.drawingCompare.autoAlignSuccessToastMsg');
    });

    it(`should set the auto alignment success config to null if argument is false`, () => {
      const service: DrawingCompareSnackbarService = TestBed.inject(DrawingCompareSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
  
      service.toggleAutoAlignSuccess(false);
  
      expect(service.autoAlignSuccessConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

  describe('toggleManualAlignSuccess', () => {
    it(`should set the manual alignment success config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.ManualAlignmentSuccess,
        content: 'translatedContent',
        type: 'snack-success',
        icon: 'fa fa-check-circle'
      };
  
      const service: DrawingCompareSnackbarService = TestBed.inject(DrawingCompareSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValue('translatedContent');
  
      service.toggleManualAlignSuccess(true);
  
      expect(service.manualAlignSuccessConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual('sharedAnnotations.drawingCompare.manualAlignSuccessToastMsg');
    });

    it(`should set the manual alignment success config to null if argument is false`, () => {
      const service: DrawingCompareSnackbarService = TestBed.inject(DrawingCompareSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
  
      service.toggleManualAlignSuccess(false);
  
      expect(service.manualAlignSuccessConfig).toBeNull();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

  describe('hideAllSnackbars', () => {
    it(`should hide all the snackbars`, () => {
      const service: DrawingCompareSnackbarService = TestBed.inject(DrawingCompareSnackbarService);
      spyOn(service, 'toggleManualAlignStepOne');
      spyOn(service, 'toggleManualAlignStepTwo');
      spyOn(service, 'toggleAutoAlignSuccess');
      spyOn(service, 'toggleManualAlignSuccess');

      service.hideAllSnackbars();

      expect(service.toggleManualAlignStepOne).toHaveBeenCalledWith(false);
      expect(service.toggleManualAlignStepTwo).toHaveBeenCalledWith(false);
      expect(service.toggleAutoAlignSuccess).toHaveBeenCalledWith(false);
      expect(service.toggleManualAlignSuccess).toHaveBeenCalledWith(false);
    });
  });

});
