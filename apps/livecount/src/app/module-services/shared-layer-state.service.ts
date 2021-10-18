import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/layers/feature'
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Observable, BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SharedLayerStateService extends StateService {
  featureLayers$: Observable<boolean>;
  toggleManageLayerSlider$ = new BehaviorSubject(false); // TODO: Maintain toggle status in layers state.

  constructor(
    private licenseFacade: LicenseFacade
  ) {
    super();
    const environmentFeatures = environment.features;
    this.featureLayers$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_Layers || environmentFeatures.layers));
  }
}
