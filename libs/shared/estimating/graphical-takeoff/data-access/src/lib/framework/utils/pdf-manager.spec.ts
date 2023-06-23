import { TestBed } from '@angular/core/testing';
import { PdfManager } from './pdf-manager';

describe('PdfManager', () => {
  let service: PdfManager;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PdfManager);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('canLoadPdfFileOnCanvas', () => {
    it('should return true if the "getTransform" method is defined on context canvas', () => {
      const canvasContext = { getTransform: () => {} };
      const canvas = {
        remove: jasmine.createSpy('DOM.element.remove'),
        getContext: jasmine.createSpy('canvas.getContext').and.returnValue(canvasContext),
      } as any as HTMLCanvasElement;

      const createElementSpy = spyOn(document, 'createElement').and.returnValue(canvas);

      const result = service.canLoadPdfFileOnCanvas();

      expect(result).toBeTrue();
      expect(createElementSpy).toHaveBeenCalledTimes(1);
      expect(canvas.getContext).toHaveBeenCalledTimes(1);
      expect(canvas.remove).toHaveBeenCalledTimes(1);
    });

    it('should return false if the "getTransform" method is not defined on context canvas', () => {
      const canvasContext = {};
      const canvas = {
        remove: jasmine.createSpy('DOM.element.remove'),
        getContext: jasmine.createSpy('canvas.getContext').and.returnValue(canvasContext),
      } as any as HTMLCanvasElement;

      const createElementSpy = spyOn(document, 'createElement').and.returnValue(canvas);

      const result = service.canLoadPdfFileOnCanvas();

      expect(result).toBeFalse();
      expect(createElementSpy).toHaveBeenCalledTimes(1);
      expect(canvas.getContext).toHaveBeenCalledTimes(1);
      expect(canvas.remove).toHaveBeenCalledTimes(1);
    });
  });
});
