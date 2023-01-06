import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate } from '@angular/router';
import { SharedProjectsDesktopUiProjectsFacade } from '@hcworkspace/shared-projects-desktop-ui/projects/data-access';

@Injectable({
  providedIn: 'root',
})
/**
 * The purpose of this class is not to block the access to any route, but to
 * store the licenseId passed in as an argument to the load url (when the app is called from the desktop app browser)
 */
export class ConnectLicenseIdGuard implements CanActivate {
  public window = window;

    constructor(
    private readonly projectsFacade: SharedProjectsDesktopUiProjectsFacade,
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const { licenseId } = route.queryParams;

    if (licenseId) {
      this.projectsFacade.setCustomersDirectConnectLicenseId(licenseId);
    }

    return true;
  }
}
