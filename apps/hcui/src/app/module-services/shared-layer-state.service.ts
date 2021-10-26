import { Injectable } from '@angular/core';
import { Style } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '@hcworkspace/shared/layers/feature'
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { StylesFacade } from '@hcworkspace/shared/styles/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SharedLayerStateService extends StateService {
  featureLayers$: Observable<boolean>;
  styles$: Observable<Style[]>
  
  constructor(
    private licenseFacade: LicenseFacade,
    private stylesFacade: StylesFacade
  ) {
    super();
    const environmentFeatures = environment.features;
    this.styles$ =this.stylesFacade.styles$;
    this.featureLayers$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_Layers || environmentFeatures.layers));
  }
}
