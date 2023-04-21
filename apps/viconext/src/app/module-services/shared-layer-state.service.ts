import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class SharedLayerStateService extends StateService {
  styles$: Observable<Style[]>;
  selectedAnnotationLayerId$ = this.annotationsFacade.selectedAnnotationLayerId$;
  selectedAnnotationLayerChanged = (layerId: string) => this.annotationsFacade.selectedAnnotationLayerChanged(layerId);

  constructor(
    private stylesFacade: StylesFacade,
    private annotationsFacade: AnnotationsFacade,
    private licenseFacade: LicenseFacade
  ) {
    super();

    this.styles$ = combineLatest([
      this.licenseFacade.featureDevDiffLevelsStyles$,
      this.stylesFacade.companyStyles$,
      this.stylesFacade.jobStyles$,
    ]).pipe(
      map(([isIndustrySelectionEnabled, companyStyles, jobStyles]) => {
        return isIndustrySelectionEnabled ? jobStyles : companyStyles;
      })
    );
  }
}
