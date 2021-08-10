import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/shared/drawings/feature';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SharedDrawingsStateService extends StateService {
  lcFeatures$: Observable<boolean> = of(true);
  enableMultiSelection$: Observable<boolean> = of(true);
  enableReordering$: Observable<boolean> = of(true);
  enableNewDrawingList$: Observable<boolean>;

  constructor(private licenseFacade:LicenseFacade ) {
    super();
    const environmentFeatures = environment.features;

    this.enableNewDrawingList$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_DrawingList || environmentFeatures.drawingList));
  }
  
  canDeleteDrawing(id: string): Observable<boolean> {
    return of(false);
  }
}
