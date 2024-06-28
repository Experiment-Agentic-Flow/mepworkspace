import { TestBed } from '@angular/core/testing';
import { SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SnackbarNames } from '@hcworkspace/shared/estimating/annotations/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { DrawingCompareSnackbarService } from './drawing-compare-snackbar-service';

describe('DrawingCompareSnackbarService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        DrawingCompareSnackbarService,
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
      };

      const service: DrawingCompareSnackbarService = TestBed.inject(DrawingCompareSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValues('translatedContent');

      service.toggleManualAlignStepOne(true);

      expect(service.manualAlignStepOneConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual('sharedAnnotations.drawingCompare.firstManualAlignToastMsg');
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
      };

      const service: DrawingCompareSnackbarService = TestBed.inject(DrawingCompareSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValues('translatedContent');

      service.toggleManualAlignStepTwo(true);

      expect(service.manualAlignStepTwoConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual('sharedAnnotations.drawingCompare.secondManualAlignToastMsg');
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
        icon: 'fa fa-check-circle',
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
        icon: 'fa fa-check-circle',
      };

      const service: DrawingCompareSnackbarService = TestBed.inject(DrawingCompareSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValue('translatedContent');

      service.toggleManualAlignSuccess(true);

      expect(service.manualAlignSuccessConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual(
        'sharedAnnotations.drawingCompare.manualAlignSuccessToastMsg'
      );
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

  describe('toggleRealignSuccess', () => {
    it(`should set the realign success config if argument is true`, () => {
      const expected: SnackbarConfig = {
        id: SnackbarNames.RealignSuccess,
        content: 'translatedContent',
        type: 'snack-success',
        icon: 'fa fa-check-circle',
      };

      const service: DrawingCompareSnackbarService = TestBed.inject(DrawingCompareSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValue('translatedContent');

      service.toggleRealignSuccess(true);

      expect(service.realignSuccessConfig).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual(
        'sharedAnnotations.drawingCompare.realignSuccessToastMsg'
      );
    });

    it(`should set the realign alignment success config to null if argument is false`, () => {
      const service: DrawingCompareSnackbarService = TestBed.inject(DrawingCompareSnackbarService);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      service.toggleRealignSuccess(false);

      expect(service.realignSuccessConfig).toBeNull();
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
      spyOn(service, 'toggleRealignSuccess');

      service.hideAllSnackbars();

      expect(service.toggleManualAlignStepOne).toHaveBeenCalledWith(false);
      expect(service.toggleManualAlignStepTwo).toHaveBeenCalledWith(false);
      expect(service.toggleAutoAlignSuccess).toHaveBeenCalledWith(false);
      expect(service.toggleManualAlignSuccess).toHaveBeenCalledWith(false);
      expect(service.toggleRealignSuccess).toHaveBeenCalledWith(false);
    });
  });
});
