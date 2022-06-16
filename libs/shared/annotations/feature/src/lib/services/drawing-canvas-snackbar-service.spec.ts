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

  describe('hideAllSnackbars', () => {
    it(`should hide all the snackbars`, () => {
      const service: DrawingCanvasSnackbarService = TestBed.inject(DrawingCanvasSnackbarService);
      spyOn(service, 'toggleLinkedViewNext');

      service.hideAllSnackbars();

      expect(service.toggleLinkedViewNext).toHaveBeenCalledWith(false);
    });
  });
});