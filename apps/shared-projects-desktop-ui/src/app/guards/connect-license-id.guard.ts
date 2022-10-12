import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate } from '@angular/router';
import { SharedProjectsDesktopUiProjectsFacade } from '@hcworkspace/shared-projects-desktop-ui/projects/data-access';

@Injectable({
  providedIn: 'root',
})
export class ConnectLicenseIdGuard implements CanActivate {
  public window = window;

    constructor(
    private projectsFacade: SharedProjectsDesktopUiProjectsFacade,
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const { licenseId } = route.queryParams;

    if (licenseId) {
      this.projectsFacade.setCustomersDirectConnectLicenseId(licenseId);
    }

    return false;
  }
}
