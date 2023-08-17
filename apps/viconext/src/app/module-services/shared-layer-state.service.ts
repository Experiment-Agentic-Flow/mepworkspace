import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StateService } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
//import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { combineLatest, Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { MockService } from '../services/mock.service';

@Injectable({ providedIn: 'root' })
export class SharedLayerStateService extends StateService {
  selectedAnnotationLayerId$ = this.annotationsFacade.selectedAnnotationLayerId$;
  styles$: Observable<Style[]>;
  userId$ = this.mepAuthenticateFacade.userId$;
  selectedAnnotationLayerChanged = (layerId: string) => this.annotationsFacade.selectedAnnotationLayerChanged(layerId);

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private mockService: MockService,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {
    super();

    this.styles$ = combineLatest([
      of(false),
      of([this.mockService.loadStyle()]),
      of([this.mockService.loadStyle()]),
    ]).pipe(
      map(([isIndustrySelectionEnabled, companyStyles, jobStyles]) => {
        return companyStyles;
      })
    );
  }
}
