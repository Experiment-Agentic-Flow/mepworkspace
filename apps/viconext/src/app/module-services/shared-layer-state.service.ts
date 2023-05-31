import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
//import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { combineLatest, Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class SharedLayerStateService extends StateService {
  styles$: Observable<Style[]>;
  selectedAnnotationLayerId$ = this.annotationsFacade.selectedAnnotationLayerId$;
  selectedAnnotationLayerChanged = (layerId: string) => this.annotationsFacade.selectedAnnotationLayerChanged(layerId);

  constructor(
    private annotationsFacade: AnnotationsFacade,
  ) {
    super();

    this.styles$ = combineLatest([
      of(false),
      of(this.loadStyle()),
      of(this.loadStyle()),
    ]).pipe(
      map(([isIndustrySelectionEnabled, companyStyles, jobStyles]) => {
        return isIndustrySelectionEnabled ? jobStyles : companyStyles;
      })
    );
  }

  private loadStyle(): Style[]{
    let style =[ {
      id: 'default',
      name: 'Default',
      pointStyle: 'circle',
      linePattern: 0,
      pointSize: 3,
      strokeWidth: 3,
      highlighterWidth: 20,
      pointColor: '#084a91',
      fillColor: '#084a91',
      lineColor: '#084a91',
      highlighterColor: '#ffff00',
      transparency: 0,
      industries: [],
      jobId: 'default',
      opacity: 1,
    }];
    return style;
  }
}
