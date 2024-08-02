import { Injectable } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StateService } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class SharedLayerStateService extends StateService {
  selectedAnnotationLayerId$ = this.annotationsFacade.selectedAnnotationLayerId$;
  companyStyles$ = this.stylesFacade.companyStyles$;
  jobStyles$ = this.stylesFacade.jobStyles$;
  userId$ = this.mepAuthenticateFacade.userId$;
  selectedEstimate$ = this.estimatesFacade.selectedEstimate$;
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
