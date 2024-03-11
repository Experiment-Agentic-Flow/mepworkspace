import { Injectable } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as estimateAssembliesTakeoffAction from './estimate-assemblies-takeoff.actions';
import { EstimateAssembliesTakeoffPartialState } from './estimate-assemblies-takeoff.reducer';
import * as estimateAssembliesTakeoffSelectors from './estimate-assemblies-takeoff.selectors';
import { Actions, ofType } from '@ngrx/effects';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { RecommendedItemViewModel } from '@hcworkspace/hcui/content-provider/item-library/data-access';

@Injectable({ providedIn: 'root' })
export class EstimateAssembliesTakeoffFacade {
  isDisplayTakeoffEstimateAssemblyPanel$: Observable<boolean>;

  constructor(private store: Store<EstimateAssembliesTakeoffPartialState>, private actions$: Actions) {
    this.isDisplayTakeoffEstimateAssemblyPanel$ = this.store.select(
      estimateAssembliesTakeoffSelectors.getIsDisplayTakeoffEstimateAssembliesPanel
    );  
  }

  loadEstimateAssemblies() {
    this.store.dispatch(estimateAssembliesTakeoffAction.refreshEstimateAssemblies());
  }

  takeoffRecommendedEstimateAssembly(content: RecommendedItemViewModel, annotationGroup: AnnotationGroup) {
    this.store.dispatch(estimateAssembliesTakeoffAction.recommendedContentSelected({content , annotationGroup }));
  }
}
