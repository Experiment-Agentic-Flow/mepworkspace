import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';

@Injectable({ providedIn: 'root' })
export class SharedLayerStateService extends StateService {
  companyStyles$ = this.stylesFacade.companyStyles$;
  selectedAnnotationLayerId$ = this.annotationsFacade.selectedAnnotationLayerId$;
  selectedAnnotationLayerChanged = (layerId: string) => this.annotationsFacade.selectedAnnotationLayerChanged(layerId);

  constructor(private stylesFacade: StylesFacade, private annotationsFacade: AnnotationsFacade) {
    super();
  }
}
