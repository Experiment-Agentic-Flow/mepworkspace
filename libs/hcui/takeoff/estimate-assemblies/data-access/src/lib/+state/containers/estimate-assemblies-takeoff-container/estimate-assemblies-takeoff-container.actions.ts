import { AssemblyDefinition } from "@hcworkspace/hcui/takeoff/assemblies/model";
import { createAction, props } from "@ngrx/store";

// The actions declared within this file are to be dispatched exclusively by the EstimateAssembliesTakeoffContainerComponent via the EstimateAssembliesTakeoffContainerFacade
// No other component or part of the system should be allowed dispatch these actions.
// They should be scoped using suffix [Custom Items Takeoff Container]

export const assemblySelectedForTakeoff = createAction(
    '[Estimate Assemblies Takeoff] Assembly Selected For Takeoff',
    props<{ assemblyData: { itemId: string; catalog: string } }>()
  );
 
