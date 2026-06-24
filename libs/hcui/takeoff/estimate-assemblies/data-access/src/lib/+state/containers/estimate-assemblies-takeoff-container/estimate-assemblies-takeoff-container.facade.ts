import { Injectable } from '@angular/core';
import * as estimateAssembliesTakeoffSelectors from '../../estimate-assemblies-takeoff.selectors';
import * as estimateAssembliesTakeoffContainerActions from './estimate-assemblies-takeoff-container.actions';
import { Observable } from 'rxjs';
import { Store } from '@ngrx/store';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { EstimateAssembliesTakeoffPartialState } from '../../estimate-assemblies-takeoff.reducer';
import { AssemblyDefinition } from '@hcworkspace/hcui/takeoff/assemblies/model';

/**
 * Ngrx facade that exposes state that is relevant for the EstimateAssemblyTakeoffContainerComponent
 * @remarks
 * This class is not being provided to the root injector as it is intended to be used by the specified component only.
 */
@Injectable()
export class EstimateAssembliesTakeoffContainerFacade {
  isDisplayTakeoffEstimateAssemblyPanel$: Observable<boolean>;

  constructor(private store: Store<EstimateAssembliesTakeoffPartialState>) {
    this.isDisplayTakeoffEstimateAssemblyPanel$ = this.store.select(
      estimateAssembliesTakeoffSelectors.getIsDisplayTakeoffEstimateAssembliesPanel
    );
  }

  takeoffContentSelected(assemblyData: { itemId: string; catalog: string }) {
    this.store.dispatch(estimateAssembliesTakeoffContainerActions.assemblySelectedForTakeoff({ assemblyData }));
  }

}
