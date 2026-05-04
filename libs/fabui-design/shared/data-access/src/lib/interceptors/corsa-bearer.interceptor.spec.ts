import { HttpClient, HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FABUI_DESIGN_CORSA_API_URI } from '@hcworkspace/fabui-design/shared/util';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { CorsaBearerInterceptor } from './corsa-bearer.interceptor';

describe('CorsaBearerInterceptor', () => {
  const corsaBase = 'https://test-corsa.example.com/corsaservice';
  let http: HttpClient;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    const facade = { token$: of('test-access-token') } as MepAuthenticateFacade;
    const transloco = { getActiveLang: () => 'en-US' } as TranslocoService;

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        { provide: FABUI_DESIGN_CORSA_API_URI, useValue: corsaBase },
        { provide: MepAuthenticateFacade, useValue: facade },
        { provide: TranslocoService, useValue: transloco },
        { provide: HTTP_INTERCEPTORS, useClass: CorsaBearerInterceptor, multi: true },
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('adds Authorization for Corsa URLs when token is present', (done) => {
    const url = `${corsaBase}/project/search`;
    http.get(url).subscribe((res) => {
      expect(res).toEqual({ ok: true });
      done();
    });
    const req = httpMock.expectOne(url);
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-access-token');
    req.flush({ ok: true });
  });

  it('skips when URL is not under Corsa base', (done) => {
    const url = 'https://other.api.example.com/data';
    http.get(url).subscribe((res) => {
      expect(res).toEqual({ ok: 1 });
      done();
    });
    const req = httpMock.expectOne(url);
    expect(req.request.headers.get('Authorization')).toBeNull();
    req.flush({ ok: 1 });
  });
});

describe('CorsaBearerInterceptor without token', () => {
  const corsaBase = 'https://test-corsa.example.com/corsaservice';
  let http: HttpClient;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    const facade = { token$: of(null as string | null) } as MepAuthenticateFacade;
    const transloco = { getActiveLang: () => 'en-US' } as TranslocoService;

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        { provide: FABUI_DESIGN_CORSA_API_URI, useValue: corsaBase },
        { provide: MepAuthenticateFacade, useValue: facade },
        { provide: TranslocoService, useValue: transloco },
        { provide: HTTP_INTERCEPTORS, useClass: CorsaBearerInterceptor, multi: true },
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('does not set Authorization when token is missing', (done) => {
    const url = `${corsaBase}/project/1`;
    http.get(url).subscribe((res) => {
      expect(res).toBeNull();
      done();
    });
    const req = httpMock.expectOne(url);
    expect(req.request.headers.get('Authorization')).toBeNull();
    req.flush(null);
  });
});
