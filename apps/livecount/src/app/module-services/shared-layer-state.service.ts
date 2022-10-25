import { Injectable } from '@angular/core';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { StateService } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SharedLayerStateService extends StateService {
  featureLayers$: Observable<boolean>;
  styles$: Observable<Style[]>;
  selectedAnnotationLayerId$: Observable<string>;
  selectedAnnotationLayerChanged = (layerId: string) => this.annotationsFacade.selectedAnnotationLayerChanged(layerId);

  constructor(
    private licenseFacade: LicenseFacade,
    private stylesFacade: StylesFacade,
    private annotationsFacade: AnnotationsFacade
  ) {
    super();
    const environmentFeatures = environment.features;
    this.styles$ = this.stylesFacade.styles$;
    this.featureLayers$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_Layers || environmentFeatures.layers)
    );
    this.selectedAnnotationLayerId$ = this.annotationsFacade.selectedAnnotationLayerId$;
  }
}
