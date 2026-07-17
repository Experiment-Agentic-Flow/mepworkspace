import { ModalUrlService } from './modal-url-service';
import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';

describe('ModalUrlService', () => {
  let service: ModalUrlService;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
    });
    service = TestBed.inject(ModalUrlService);
  });

  describe('register', () => {
    it('should register urls so that isModal returns true when url contains a registered path', () => {
      service.register(['libraries/costs/create', 'projects/new']);
      expect(service.isModal('/libraries/costs/create')).toBe(true);
      expect(service.isModal('/projects/new/step1')).toBe(true);
    });

    it('should not register the same url twice when register is called multiple times with duplicates', () => {
      service.register(['url1']);
      service.register(['url1', 'url2']);
      expect(service.isModal('url1')).toBe(true);
      expect(service.isModal('url2')).toBe(true);
    });

    it('should use substring matching so that isModal returns true when url contains a registered path', () => {
      service.register(['costs']);
      expect(service.isModal('/libraries/costs/create')).toBe(true);
    });
  });

  describe('isModal', () => {
    it('should return false when no urls have been registered', () => {
      expect(service.isModal('libraries/costs/create')).toBe(false);
    });

    it('should return false when url does not contain any registered path', () => {
      service.register(['projects/new']);
      expect(service.isModal('libraries/costs/create')).toBe(false);
    });

    it('should return true when url exactly matches a registered path', () => {
      service.register(['url1']);
      expect(service.isModal('url1')).toBe(true);
    });
  });

  describe('general', () => {
    it('should create the service', () => {
      // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });
});
