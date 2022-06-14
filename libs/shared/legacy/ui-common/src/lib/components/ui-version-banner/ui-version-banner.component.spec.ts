import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import {
  UiVersionBannerComponent,
  BannerLocationProvider,
  WindowBannerLocationProvider,
} from './ui-version-banner.component';
import { By } from '@angular/platform-browser';

interface TestLocation {
  hostname: string;
  origin: string;
}

class TestBannerLocationProvider extends BannerLocationProvider {
  constructor(location: TestLocation) {
    super();
    this._location = location;
  }

  private _location: TestLocation;

  getLocation(): Location {
    return <Location>this._location;
  }
}

describe('UiVersionBannerComponent', () => {
  let component: UiVersionBannerComponent;
  let fixture: ComponentFixture<UiVersionBannerComponent>;
  let httpMock: HttpTestingController;
  let locationMock: TestLocation;

  async function initTestBed() {
    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      declarations: [UiVersionBannerComponent],
      providers: [WindowBannerLocationProvider],
    })
      .overrideProvider(BannerLocationProvider, { useValue: new TestBannerLocationProvider(locationMock) })
      .compileComponents()
      .then(() => {
        httpMock = TestBed.inject(HttpTestingController);
        fixture = TestBed.createComponent(UiVersionBannerComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
      });
  }

  beforeEach(() => {
    // We don't use a real Location implementation because we don't
    // care about the other properties.  These are the only two used
    // in testing.
    locationMock = {
      hostname: undefined,
      origin: 'testing',
    };
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('displays version from json', async () => {
    // Something other than "localhost" so that the HttpClient is used.
    locationMock.hostname = 'not_localhost';
    await initTestBed();

    const expectedEnvironment = 'dev';
    const expectedVersion = '12345';

    const req = httpMock.expectOne('testing/version.json');
    expect(req.request.method).toBe('GET');
    req.flush({ Environment: expectedEnvironment, Version: expectedVersion });

    expect(component.client.Environment).toBe(expectedEnvironment);
    expect(component.client.Version).toBe(expectedVersion);

    // TODO
    /*fixture.detectChanges();

    const env = fixture.debugElement.query(By.css('#ui-env'));
    expect(env).not.toBeUndefined();
    expect(env.nativeElement.innerHTML).toBe(expectedEnvironment);

    const ver = fixture.debugElement.query(By.css('#ui-ver'));
    expect(ver).not.toBeUndefined();
    expect(ver.nativeElement.innerHTML).toBe(expectedVersion);   */
  });

  it('displays version from localhost', async () => {
    // Use "localhost" so that the HttpClient is NOT used.
    locationMock.hostname = 'localhost';
    await initTestBed();

    const expectedEnvironment = 'local';
    const expectedVersion = 'none';

    httpMock.expectNone('testing/version.json');

    expect(component.client.Environment).toBe(expectedEnvironment);
    expect(component.client.Version).toBe(expectedVersion);

    // TODO
    /*fixture.detectChanges();

    const env = fixture.debugElement.query(By.css('#ui-env'));
    expect(env.nativeElement.innerHTML).toBe(expectedEnvironment);

    const ver = fixture.debugElement.query(By.css('#ui-ver'));
    expect(ver.nativeElement.innerHTML).toBe(expectedVersion);

    const banner = fixture.debugElement.query(By.css('#ui-version-banner'));
    expect(banner).not.toBeUndefined();
    expect(window.getComputedStyle(banner.nativeElement).display).not.toBe("none");*/
  });

  it('hides from json when env no in showInEnvironments', async () => {
    // Something other than "localhost" so that the HttpClient is used.
    locationMock.hostname = 'not_localhost';
    await initTestBed();

    const expectedEnvironment = 'prod';
    const expectedVersion = '12345';

    expect(component.showInEnvironments).not.toContain(expectedEnvironment);

    const req = httpMock.expectOne('testing/version.json');
    expect(req.request.method).toBe('GET');
    req.flush({ Environment: expectedEnvironment, Version: expectedVersion });

    expect(component.client.Environment).toBe(expectedEnvironment);
    expect(component.client.Version).toBe(expectedVersion);
    expect(component.hide).toBeTruthy();

    fixture.detectChanges();

    const banner = fixture.debugElement.query(By.css('#ui-version-banner'));
    expect(banner).not.toBeUndefined();
    expect(window.getComputedStyle(banner.nativeElement).display).toBe('none');
  });

  it('getLocation() should return the location', async () => {
    await initTestBed();

    const locationProvider = TestBed.inject(WindowBannerLocationProvider);

    const location = locationProvider.getLocation();

    expect(location).toBeTruthy();

    httpMock.expectOne('testing/version.json').flush({});
  });

  it('httpClient.get should return the error if it occurs', async () => {
    await initTestBed();

    const mockRequest = httpMock.expectOne('testing/version.json');

    const error = new ErrorEvent('ERROR');
    mockRequest.error(error, { status: 403, statusText: 'Invalid' });

    httpMock.verify();

    expect().nothing();
  });
});
