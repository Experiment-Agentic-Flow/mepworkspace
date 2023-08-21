import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class SetProjectsResolverService implements Resolve<boolean> {
  constructor(private projectsFacade: ProjectsFacade, private licenseFacade: LicenseFacade) {}

  resolve() {
    this.licenseFacade.license$.pipe(take(1)).subscribe((license) => {
      this.projectsFacade.setCustomersConnectLicenseId(license.accountId, license.productSku);
    });

    return true;
  }
}
