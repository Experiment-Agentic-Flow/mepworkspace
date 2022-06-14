import { TestBed } from '@angular/core/testing';
import { SnackbarEvents, SnackbarNames } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DrawingCanvasSnackbarDefinition } from './drawing-canvas-snackbar-definition';

describe('DrawingCanvasSnackbarDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        DrawingCanvasSnackbarDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should create', () => {
    const service: DrawingCanvasSnackbarDefinition = TestBed.inject(DrawingCanvasSnackbarDefinition);
    expect(service).toBeTruthy();
  });

  describe('getLinkedViewNext', () => {
    it(`should return the config for the linked view snackbar`, () => {
      const expected = {
        id: SnackbarNames.LinkedViewNextStep,
        content: 'translatedContent',
        type: 'snack-info',
        icon: null,
        okBtn: { 
          type: SnackbarEvents.LinkedViewNextStepOk, 
          text: 'translatedOk'
        },
        cancelBtn: { 
          type: SnackbarEvents.LinkedViewNextStepCancel, 
          text: 'translatedCancel'
        }
      };
  
      const service: DrawingCanvasSnackbarDefinition = TestBed.inject(DrawingCanvasSnackbarDefinition);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValues(
        'translatedContent',
        'translatedOk',
        'translatedCancel'
      );
  
      const result = service.getLinkedViewNext();
  
      expect(result).toEqual(expected);
      expect(translateSpy.calls.all()[0].args[0]).toEqual('linkedView.nextStepToast.content');
      expect(translateSpy.calls.all()[1].args[0]).toEqual('linkedView.nextStepToast.nextButton');
      expect(translateSpy.calls.all()[2].args[0]).toEqual('linkedView.nextStepToast.cancelButton');
    });
  });

});