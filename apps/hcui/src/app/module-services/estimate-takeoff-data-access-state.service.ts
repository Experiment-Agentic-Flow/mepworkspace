import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/takeoff/estimate/data-access';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { AutomaticFittingsFacade, AutomaticFittingsToggleFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import {
  AnnotationGroup,
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';

@Injectable({ providedIn: 'root' })
export class EstimateTakeoffDataAccessStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  accessToken$: Observable<string>;
  featureAutomaticFittings$: Observable<boolean>= this.licenseFacade.featureAutomaticFittings$;
  isFittingGenerationEnabled$ = this.automaticFittingsToggleFacade.isFittingGenerationEnabled$;
  currentAnnotation$: Observable<AnnotationGroup> =this.annotationsFacade.currentAnnotation$;

  constructor(
    private estimateFacade: HcuiEstimatesFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade,
    private automaticFittingsToggleFacade: AutomaticFittingsToggleFacade,
    private annotationsFacade: AnnotationsFacade,
    private automaticFittingsFacade: AutomaticFittingsFacade
  ) {
    super();
    this.selectedEstimateId$ = this.estimateFacade.selectedEstimateId$;
    this.accessToken$ = this.mepAuthenticateFacade.token$;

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
