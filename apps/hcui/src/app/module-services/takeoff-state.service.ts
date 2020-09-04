import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/hcui/takeoff/data-access';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { combineLatest } from 'rxjs';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/persist';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { map } from 'rxjs/operators';
import { DrawingsFacade } from '@hcworkspace/drawings';

@Injectable({ providedIn: 'root' })
export class TakeoffStateService extends StateService {
  isUkLicense$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
  isEUContent$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  contentProvider$: Observable<ContentProviderConfig>;
  showCountLengthColumn$: Observable<boolean>;

  constructor(
    private licenseFacade: LicenseFacade,
    private drawingsFacade: DrawingsFacade,
    private contentProviderFactory: ContentProviderFactory
  ) {
    super();
    this.isUkLicense$ = this.licenseFacade.isUkLicenseFlag$;
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
    this.isEUContent$ = this.licenseFacade.isEUContent$;
    this.isCHLicense$ = this.licenseFacade.isCHLicenseFlag$;
    this.contentProvider$ = this.contentProviderFactory.getContentProvider();
    this.showCountLengthColumn$ = combineLatest([
      this.drawingsFacade.allDrawings$,
      this.licenseFacade.featureCountLength$
    ]).pipe(
      map(([allDrawings, isCountLengthEnabled]) => {
        return isCountLengthEnabled ? allDrawings.some(drawing => drawing.isDigitalDrawing) : false;
      })
    );
  }
}
