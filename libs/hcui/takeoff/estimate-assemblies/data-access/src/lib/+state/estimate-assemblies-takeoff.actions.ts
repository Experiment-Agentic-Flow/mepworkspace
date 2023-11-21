import { EstimateLineItem } from "@hcworkspace/takeoff/estimate/model";
import { createAction, props } from "@ngrx/store";

export const refreshEstimateAssemblies = createAction('[Estimate Assemblies Takeoff] Refresh Estimate Assemblies');

export const contentSelected = createAction('[Estimate Assemblies Takeoff] Content Selected',
    props<{ content: EstimateLineItem }>()
    );
