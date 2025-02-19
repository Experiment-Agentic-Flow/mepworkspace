import { ModalUrlService } from './modal-url-service';
import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';

describe(ModalUrlService.name, () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
    })
  );

  it('should check Modal service', () => {
    const service: ModalUrlService = TestBed.inject(ModalUrlService);
    expect(service).toBeTruthy();
  });

  it('should check Modal service1', () => {
    const service: ModalUrlService = TestBed.inject(ModalUrlService);

    const urls = ['url1', 'url2'];
    service.register(urls);
    expect(service.isModal('url1')).toBe(true);
    service.register(['url1']);
    expect(service.isModal('url3')).toBe(false);
  });
});
