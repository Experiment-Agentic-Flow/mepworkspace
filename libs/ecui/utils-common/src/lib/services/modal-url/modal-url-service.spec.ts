import { ModalUrlService } from './modal-url-service';
import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';

describe('ModalUrlService', () => {
  let service: ModalUrlService;

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
    })
  );

  beforeEach(() => {
    service = TestBed.inject(ModalUrlService);
  });

  describe('register', () => {
    it('should register urls and allow isModal to identify registered paths', () => {
      const urls = ['url1', 'url2'];
      service.register(urls);
      expect(service.isModal('url1')).toBe(true);
      service.register(['url1']);
      expect(service.isModal('url3')).toBe(false);
    });
  });

  describe('general', () => {
    it('should create the service', () => { // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });

});
