import { TestBed } from '@angular/core/testing';
import { FileProcessingStepLoadingService } from './file-processing-step-loading.service';

describe('FileProcessingStepLoadingService', () => {
  let service: FileProcessingStepLoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [FileProcessingStepLoadingService],
    });
    service = TestBed.inject(FileProcessingStepLoadingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have isLoading as false by default', () => {
    expect(service.isLoading()).toBe(false);
  });

  describe('markLoading()', () => {
    it('should set isLoading to true', () => {
      service.markLoading();

      expect(service.isLoading()).toBe(true);
    });

    it('should remain true when called multiple times', () => {
      service.markLoading();
      service.markLoading();

      expect(service.isLoading()).toBe(true);
    });
  });

  describe('markLoaded()', () => {
    it('should set isLoading to false', () => {
      service.markLoading();

      service.markLoaded();

      expect(service.isLoading()).toBe(false);
    });

    it('should remain false when called when already false', () => {
      service.markLoaded();

      expect(service.isLoading()).toBe(false);
    });

    it('should remain false when called multiple times', () => {
      service.markLoading();
      service.markLoaded();
      service.markLoaded();

      expect(service.isLoading()).toBe(false);
    });
  });

  describe('markLoading() then markLoaded() cycle', () => {
    it('should toggle correctly across multiple cycles', () => {
      service.markLoading();
      expect(service.isLoading()).toBe(true);

      service.markLoaded();
      expect(service.isLoading()).toBe(false);

      service.markLoading();
      expect(service.isLoading()).toBe(true);

      service.markLoaded();
      expect(service.isLoading()).toBe(false);
    });
  });
});
