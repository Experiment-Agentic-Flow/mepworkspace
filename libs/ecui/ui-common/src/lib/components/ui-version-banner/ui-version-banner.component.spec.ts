import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UiVersionBannerComponent } from './ui-version-banner.component';
import { BannerLocationProvider } from './banner-location-provider';
import { Ping } from './ping.interface';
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
    return <Location> this._location;
  }
}

describe('UiVersionBannerComponent', () => {
  let component: UiVersionBannerComponent;
  let fixture: ComponentFixture<UiVersionBannerComponent>;
  let httpMock: HttpTestingController;
  let locationMock: TestLocation;

  async function initTestBed() {

    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, UiVersionBannerComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    })
      .overrideProvider(BannerLocationProvider, { useValue: new TestBannerLocationProvider(locationMock)})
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
      origin: "testing"
    }
  })

  afterEach(() => {
    httpMock.verify();
  });

  describe('ngOnInit', () => {

    it('should display version from json when not localhost', async () => {

      // Something other than "localhost" so that the HttpClient is used.
      locationMock.hostname = "not_localhost";
      await initTestBed();

      const expectedEnvironment = "dev";
      const expectedVersion = "12345";

      const req = httpMock.expectOne("testing/version.json");
      expect(req.request.method).toBe("GET");
      const value: Ping = { PingResponse: { Environment: expectedEnvironment, Version: expectedVersion } };
      req.flush(value);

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

    it('should display version from localhost without http call', async () => {

      // Use "localhost" so that the HttpClient is NOT used.
      locationMock.hostname = "localhost";
      await initTestBed();

      const expectedEnvironment = "local";
      const expectedVersion = "none";

      httpMock.expectNone("testing/version.json");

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

    it('should hide when environment not in showInEnvironments', async () => {

      // Something other than "localhost" so that the HttpClient is used.
      locationMock.hostname = "not_localhost";
      await initTestBed();

      const expectedEnvironment = "prod";
      const expectedVersion = "12345";

      expect(component.showInEnvironments).not.toContain(expectedEnvironment);

      const req = httpMock.expectOne("testing/version.json");
      expect(req.request.method).toBe("GET");
      const value: Ping = { PingResponse: { Environment: expectedEnvironment, Version: expectedVersion } };
      req.flush(value);

      expect(component.client.Environment).toBe(expectedEnvironment);
      expect(component.client.Version).toBe(expectedVersion);
      expect(component.hide).toBeTruthy();

      fixture.detectChanges();

      const banner = fixture.debugElement.query(By.css('#ui-version-banner'));
      expect(banner).not.toBeUndefined();
    });

  });

});
