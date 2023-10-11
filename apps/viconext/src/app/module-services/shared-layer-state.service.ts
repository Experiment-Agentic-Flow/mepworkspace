import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StateService } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
//import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { combineLatest, Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { MockService } from '../services/mock.service';

@Injectable({ providedIn: 'root' })
export class SharedLayerStateService extends StateService {
  selectedAnnotationLayerId$ = this.annotationsFacade.selectedAnnotationLayerId$;
  jobStyles$: Observable<Style[]>;
  companyStyles$: Observable<Style[]>;
  userId$ = this.mepAuthenticateFacade.userId$;
  enableLayerTemplatesFeature$ = of(true);
  selectedAnnotationLayerChanged = (layerId: string) => this.annotationsFacade.selectedAnnotationLayerChanged(layerId);
  selectedEstimate$ = of(this.mockService.loadEstimate());

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private mockService: MockService,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {
    super();

    this.companyStyles$ = combineLatest([of(false), of([this.mockService.loadStyle()])]).pipe(
      map(([isIndustrySelectionEnabled, companyStyles]) => {
        return companyStyles;
      })
    );

    this.jobStyles$ = combineLatest([of(false), of([this.mockService.loadStyle()])]).pipe(
      map(([isIndustrySelectionEnabled, jobStyles]) => {
        return jobStyles;
      })
    );
  }
}
