import { HttpClientModule } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SvgCustomLoader } from './svg-custom-loader';

describe('SvgCustomLoader', () => {
  const SVG = `<svg viewBox="" /></svg>`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule, HttpClientTestingModule],
      providers: [SvgCustomLoader],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SvgCustomLoader);
    expect(subject).toBeTruthy();
  });

  it(`getSvg sets 'skipIntercept' on 'true' in httpHeader`, () => {
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const loader: SvgCustomLoader = TestBed.inject(SvgCustomLoader);

    loader.getSvg('svg').subscribe((_) => {});

    const req = httpTestingController.expectOne('svg');
    expect(req.request.method).toEqual('GET');
    expect(req.request.headers.get('skipIntercept')).toBe('true');

    req.flush(SVG);
  });
});
