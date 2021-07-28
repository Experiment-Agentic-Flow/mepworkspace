import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { StateService } from '@hcworkspace/canvas';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class CanvasStateService extends StateService {
  lcFeatures$: Observable<boolean>;
  lcCopyPasteAnnotations$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade) {
    super();
    const featureFlagData$ = this.licenseFacade.featureFlagData$;
    this.lcFeatures$ = featureFlagData$.pipe(map((data) => data.TruEst_LC_Features));
    this.lcCopyPasteAnnotations$ = featureFlagData$.pipe(map((data) => data.TruEst_LC_CopyPasteAnnotations));
  }
}
