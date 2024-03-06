import { AnnotationGroup } from "@hcworkspace/shared/estimating/annotations/model";
import { EstimateLineItem } from "@hcworkspace/takeoff/estimate/model";
import { createAction, props } from "@ngrx/store";
import { RecommendedItemViewModel } from '@hcworkspace/hcui/content-provider/item-library/data-access';

export const refreshEstimateAssemblies = createAction('[Estimate Assemblies Takeoff] Refresh Estimate Assemblies');

export const contentSelected = createAction('[Estimate Assemblies Takeoff] Content Selected',
    props<{ content: EstimateLineItem }>()
);

export const recommendedContentSelected = createAction(
    '[Estimate Assemblies Takeoff] Recommended Content Selected',
    props<{ content: RecommendedItemViewModel, annotationGroup: AnnotationGroup }>()
);

