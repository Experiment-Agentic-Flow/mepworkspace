import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StateService } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SharedLayerStateService extends StateService {
  selectedAnnotationLayerId$ = this.annotationsFacade.selectedAnnotationLayerId$;
  companyStyles$ = this.stylesFacade.companyStyles$;
  jobStyles$ = this.stylesFacade.jobStyles$;
  userId$ = this.mepAuthenticateFacade.userId$;
  enableLayerTemplatesFeature$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_LayerTemplates || environment.features.layerTemplates)
  );
  selectedEstimate$: Observable<Estimate> = this.estimatesFacade.selectedEstimate$;

  selectedAnnotationLayerChanged = (layerId: string) => this.annotationsFacade.selectedAnnotationLayerChanged(layerId);

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private estimatesFacade: EstimatesFacade,
    private licenseFacade: LicenseFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private stylesFacade: StylesFacade
  ) {
    super();
  }
}
