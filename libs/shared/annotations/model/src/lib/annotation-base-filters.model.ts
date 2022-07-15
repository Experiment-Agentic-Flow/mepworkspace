import { LayerNode } from "@hcworkspace/shared/layers/data-access";
import { AnnotationFilterState } from "./annotation-filter-state.model";
import { AnnotationUser } from "./annotation-group.model";

export interface AnnotationBaseFilters {
    annotationUsers: AnnotationUser[],
    annotationLayers: LayerNode[],
    annotationFilterState: AnnotationFilterState
}