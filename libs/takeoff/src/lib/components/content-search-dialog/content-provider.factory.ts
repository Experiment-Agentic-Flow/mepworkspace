import { LuckinsProviderConfig } from "@hcworkspace/shared/content-providers/luckins/feature";
import { MockContentProviderConfig } from "@hcworkspace/shared/content-providers/mock-content/feature";
import { StateService } from "../../application-services/state.service";
import { take, map } from "rxjs/operators";
import { ContentProviderConfig } from "@hcworkspace/shared/content-search/feature";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class ContentProviderFactory {
  constructor(
    private takeoffStateService: StateService,
    private mockContentProviderConfig: MockContentProviderConfig,
    private luckinsProviderConfig: LuckinsProviderConfig) {
  }
  
  getContentProvider(): Observable<ContentProviderConfig> {
    return this.takeoffStateService.isUkLicense$.pipe(
      take(1),
      map(isUKLicense => isUKLicense ? this.luckinsProviderConfig : this.mockContentProviderConfig)
    );
  }
}