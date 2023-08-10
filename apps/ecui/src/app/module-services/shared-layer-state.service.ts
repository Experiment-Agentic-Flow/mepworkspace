import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StateService } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class SharedLayerStateService extends StateService {
  selectedAnnotationLayerId$ = this.annotationsFacade.selectedAnnotationLayerId$;
  styles$ = this.stylesFacade.jobStyles$;
  userId$ = this.mepAuthenticateFacade.userId$;

  selectedAnnotationLayerChanged = (layerId: string) => this.annotationsFacade.selectedAnnotationLayerChanged(layerId);

  constructor(
    private stylesFacade: StylesFacade,
    private annotationsFacade: AnnotationsFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {
    super();
  }
}
