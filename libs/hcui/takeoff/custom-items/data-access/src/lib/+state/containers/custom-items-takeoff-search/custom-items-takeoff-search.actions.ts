import { AnnotationGroup } from "@hcworkspace/shared/estimating/annotations/model";
import { EstimateLineItem } from "@hcworkspace/takeoff/estimate/model";
import { createAction, props } from "@ngrx/store";

// The actions declared within this file are to be dispatched exclusively by the CustomItemsTakeoffSearchComponent via the CustomItemsTakeoffSearchFacade
// No other component or part of the system should be allowed dispatch these actions.
// They should be scoped using suffix [Custom Items Takeoff Search]

  export const contentSelected = createAction(
    '[Custom Items Takeoff Search] Content Selected',
    props<{ content: EstimateLineItem }>()
  );

  export const createCustomItem = createAction('[Custom Items Takeoff Search] Create Custom Item');

  export const initiateReplaceItem = createAction(
    '[Custom Items Takeoff Search] Initiate Replace Item',
    props<EstimateLineItem>()
  );

  export const recommendedContentSelected = createAction(
    '[Custom Items Takeoff Search] Recommended Content Selected',
    props<{ content: EstimateLineItem, annotationGroup: AnnotationGroup }>()
  );
