import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import {
  AutomaticFittingsFacade,
  AutomaticFittingsToggleFacade,
} from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { StateService } from '@hcworkspace/takeoff/estimate/data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EstimateTakeoffDataAccessStateService extends StateService {
  selectedEstimateId$: Observable<string> = this.estimateFacade.selectedEstimateId$;
  accessToken$: Observable<string> = this.mepAuthenticateFacade.token$;
  featureAutomaticFittings$: Observable<boolean> = this.featureFlagsApi.featureAutomaticFittings$;
  featureAssemblyItemsEnhancements$: Observable<boolean> = this.featureFlagsApi.featureAssemblyItemsEnhancements$;
  isFittingGenerationEnabled$: Observable<boolean> = this.automaticFittingsToggleFacade.isFittingGenerationEnabled$;
  currentAnnotation$: Observable<AnnotationGroup> = this.annotationsFacade.currentAnnotation$;

  constructor(
    private estimateFacade: HcuiEstimatesFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private featureFlagsApi: FeatureFlagsApi,
    private annotationsFacade: AnnotationsFacade,
    private automaticFittingsToggleFacade: AutomaticFittingsToggleFacade,
    private automaticFittingsFacade: AutomaticFittingsFacade
  ) {
    super();
  }

  addConnector(
    currentAnnotationId: string,
    currentAnnotationDescription: string,
    connector: LengthTakeoffCircleAnnotation,
    line: LengthTakeoffLineAnnotation
  ) {
    this.automaticFittingsFacade.addConnector(connector, line, {
      id: currentAnnotationId,
      description: currentAnnotationDescription,
    });
  }

  removeLastConnector() {
    this.automaticFittingsFacade.removeLastConnector();
  }

  clearSolutionsFromState() {
    this.automaticFittingsFacade.clearSolutionsFromState();
  }
}
