import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UiVersionBannerComponent } from './ui-version-banner.component';
import { BannerLocationProvider } from './banner-location-provider';
import { Ping } from './ping.interface';
import { By } from '@angular/platform-browser';
import { WindowBannerLocationProvider } from './window-banner-location-provider';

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
    jest.resetAllMocks();
    // We don't use a real Location implementation because we don't
    // care about the other properties.  These are the only two used
    // in testing.
    locationMock = {
      hostname: undefined,
      origin: "testing"
    };
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('version display', () => {

    it('should fetch and display version from version.json when hostname is not localhost', async () => {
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
      expect(component.hide).toBeFalsy();

      fixture.detectChanges();

      const banner = fixture.debugElement.query(By.css('#ui-version-banner'));
      expect(banner).not.toBeNull();
      expect(banner.nativeElement.textContent).toContain(expectedVersion);
      expect(banner.nativeElement.textContent).toContain(expectedEnvironment);
    });

    it('should set local version without making an http call when hostname is localhost', async () => {
      locationMock.hostname = "localhost";
      await initTestBed();

      const expectedEnvironment = "local";
      const expectedVersion = "none";

      httpMock.expectNone("testing/version.json");

      expect(component.client.Environment).toBe(expectedEnvironment);
      expect(component.client.Version).toBe(expectedVersion);
      expect(component.hide).toBeFalsy();

      fixture.detectChanges();

      const banner = fixture.debugElement.query(By.css('#ui-version-banner'));
      expect(banner).not.toBeNull();
      expect(banner.nativeElement.textContent).toContain(expectedVersion);
      expect(banner.nativeElement.textContent).toContain(expectedEnvironment);
      expect(banner.classes['hide-banner']).toBeFalsy();
    });

    it('should set hide to true and apply hide-banner class when environment is not in showInEnvironments', async () => {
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
      expect(banner).not.toBeNull();
      expect(banner.classes['hide-banner']).toBeTruthy();
    });

    it('should not set client data and should keep hide as false when http request returns an error', async () => {
      locationMock.hostname = "not_localhost";
      await initTestBed();

      const req = httpMock.expectOne("testing/version.json");
      expect(req.request.method).toBe("GET");
      req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });

      expect(component.client).toBeUndefined();
      expect(component.hide).toBe(false);
    });

  });

  describe('WindowBannerLocationProvider', () => {

    it('should return window.location when getLocation is called', () => {
      const provider = new WindowBannerLocationProvider();
      expect(provider.getLocation()).toBe(window.location);
    });

  });

});
