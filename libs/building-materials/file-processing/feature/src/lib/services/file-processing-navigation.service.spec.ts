import { TestBed } from '@angular/core/testing';
import { FileProcessingNavigationService } from './file-processing-navigation.service';

describe('FileProcessingNavigationService', () => {
  let service: FileProcessingNavigationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [FileProcessingNavigationService],
    });
    service = TestBed.inject(FileProcessingNavigationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('skipGuard()', () => {
    it('should return false by default', () => {
      expect(service.skipGuard()).toBe(false);
    });

    it('should return true after setSkipGuard() is called', () => {
      service.setSkipGuard();

      expect(service.skipGuard()).toBe(true);
    });

    it('should reset to false after being read once', () => {
      service.setSkipGuard();
      service.skipGuard();

      expect(service.skipGuard()).toBe(false);
    });
  });

  describe('setSkipGuard()', () => {
    it('should cause skipGuard() to return true', () => {
      service.setSkipGuard();

      expect(service.skipGuard()).toBe(true);
    });
  });

  describe('resetSkipGuard()', () => {
    it('should reset flag to false when it was true', () => {
      service.setSkipGuard();

      service.resetSkipGuard();

      expect(service.skipGuard()).toBe(false);
    });

    it('should leave flag as false when it was already false', () => {
      service.resetSkipGuard();

      expect(service.skipGuard()).toBe(false);
    });
  });
});
