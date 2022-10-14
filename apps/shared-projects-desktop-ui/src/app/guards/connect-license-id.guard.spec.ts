import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { SharedProjectsDesktopUiProjectsFacade } from '@hcworkspace/shared-projects-desktop-ui/projects/data-access';

import { ConnectLicenseIdGuard } from './connect-license-id.guard';

describe('ConnectLicenseIdGuard', () => {
  let guard: ConnectLicenseIdGuard;
  let projectsFacade: Partial<SharedProjectsDesktopUiProjectsFacade>;

  beforeEach(() => {
    projectsFacade = {
      setCustomersDirectConnectLicenseId: jasmine.createSpy('SharedProjectsDesktopUiProjectsFacade.setCustomersDirectConnectLicenseId'),
    };

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        ConnectLicenseIdGuard,
        { provide: SharedProjectsDesktopUiProjectsFacade, useFactory: () => projectsFacade }
      ],
    });
    guard = TestBed.inject(ConnectLicenseIdGuard);
    guard.window = <any>{
      location: {
        _href: 'http://localhost/currentUrl',
        get href() {
          return this._href;
        },
        set href(value: string) {
          this._href = value;
        },
      },
    };
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  describe('canActivate', () => {
    it('should not activate the route if the license id is not null', () => {
      const licenseId = 'test-license-id';

      let result = guard.canActivate({ queryParams: { licenseId } } as any);

      expect(projectsFacade.setCustomersDirectConnectLicenseId).toHaveBeenCalledWith(licenseId);
      expect(guard.window.location.href).toEqual('http://localhost/currentUrl');
      expect(result).toBeTruthy();
    });

    it('should not activate the route if the license id is undefined', () => {
      const licenseId = undefined;

      let result = guard.canActivate({ queryParams: { licenseId } } as any);

      expect(projectsFacade.setCustomersDirectConnectLicenseId).not.toHaveBeenCalled();
      expect(guard.window.location.href).toEqual('http://localhost/currentUrl');
      expect(result).toBeTruthy();
    });
  });
});
