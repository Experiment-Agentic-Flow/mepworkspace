/**
 * Re-export WorkArea types from the unified workshop model.
 * WorkArea is now co-located with Workshop since work areas are strictly nested under workshops.
 */
export { WorkArea, DEFAULT_WORK_AREAS, getWorkAreaBySlug, getWorkAreaById, getWorkAreaName } from './workshop.model';
