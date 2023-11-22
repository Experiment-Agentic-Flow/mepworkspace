import { EstimateLineItem } from "@hcworkspace/takeoff/estimate/model";
import { createAction, props } from "@ngrx/store";

// The actions declared within this file are to be dispatched exclusively by the EstimateAssembliesTakeoffContainerComponent via the EstimateAssembliesTakeoffContainerFacade
// No other component or part of the system should be allowed dispatch these actions.
// They should be scoped using suffix [Custom Items Takeoff Container]

export const contentSelected = createAction(
    '[Estimate Assemblies Takeoff Container] Content Selected',
    props<{ content: EstimateLineItem }>()
  );
 
