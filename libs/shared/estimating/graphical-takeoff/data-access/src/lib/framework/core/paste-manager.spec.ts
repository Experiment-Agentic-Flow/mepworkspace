import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { PasteManager } from './paste-manager';

describe('PasteManager', () => {
  let service: PasteManager;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PasteManager);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('queuePasteExecution', () => {
    it('should execute image callback', fakeAsync(() => {
      const imageCallback = jasmine.createSpy('imageCallback');
      const annotationCallback = jasmine.createSpy('annotationCallback');

      service.queuePasteExecution(annotationCallback, 'annotation');
      service.queuePasteExecution(imageCallback, 'image');

      tick();

      expect(imageCallback).toHaveBeenCalled();
      expect(annotationCallback).not.toHaveBeenCalled();
    }));

    it('should execute annotation callback', fakeAsync(() => {
      const annotationCallback = jasmine.createSpy('annotationCallback');

      service.queuePasteExecution(annotationCallback, 'annotation');

      tick();
      expect(annotationCallback).toHaveBeenCalled();
    }));

    it('should execute just an image callback', fakeAsync(() => {
      const imageCallback = jasmine.createSpy('annotationCallback');

      service.queuePasteExecution(imageCallback, 'image');

      tick();
      expect(imageCallback).toHaveBeenCalled();
    }));
  });
});
