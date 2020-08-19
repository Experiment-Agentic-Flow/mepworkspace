import { LuckinsProviderConfig, LuckinsIghProviderConfig } from '@hcworkspace/shared/content-providers/luckins/feature';
import { MockContentProviderConfig } from '@hcworkspace/shared/content-providers/mock-content/feature';
import { StateService } from '../../application-services/state.service';
import { take, map } from 'rxjs/operators';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ContentProviderFactory {
  constructor(
    private takeoffStateService: StateService,
    private mockContentProviderConfig: MockContentProviderConfig,
    private luckinsProviderConfig: LuckinsProviderConfig,
    private luckinsIghProviderConfig: LuckinsIghProviderConfig
  ) {}

  getContentProvider(): Observable<ContentProviderConfig> {
    return combineLatest([this.takeoffStateService.isUkLicense$, this.takeoffStateService.isCHLicense$]).pipe(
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
