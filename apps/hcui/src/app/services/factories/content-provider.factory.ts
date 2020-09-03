import { LicenseFacade } from '@hcworkspace/persist';
import { LuckinsProviderConfig, LuckinsIghProviderConfig } from '@hcworkspace/shared/content-providers/luckins/feature';
import { MockContentProviderConfig } from '@hcworkspace/shared/content-providers/mock-content/feature';
import { take, map } from 'rxjs/operators';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ContentProviderFactory {
  constructor(
    private licenseFacade: LicenseFacade,
    private mockContentProviderConfig: MockContentProviderConfig,
    private luckinsProviderConfig: LuckinsProviderConfig,
    private luckinsIghProviderConfig: LuckinsIghProviderConfig
  ) {}

  getContentProvider(): Observable<ContentProviderConfig> {
    return combineLatest([this.licenseFacade.isUkLicenseFlag$, this.licenseFacade.isCHLicenseFlag$]).pipe(
      take(1),
      map(([isUKLicense, isCHLicense]) =>
        isUKLicense
          ? this.luckinsProviderConfig
          : isCHLicense
          ? this.luckinsIghProviderConfig
          : this.mockContentProviderConfig
      )
    );
  }
}
