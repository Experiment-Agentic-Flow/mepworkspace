export class AnnotationFilterState {
  users: Record<string, { checked: boolean; isVisible: boolean }> = {};
  layers: Record<string, { checked: boolean; isVisible: boolean; name: string }> = {};
  workspaces: Record<string, { checked: boolean; isVisible: boolean }> = {};
  pathways: Record<string, { checked: boolean; isVisible: boolean }> = {};
  avoidanceAreas: Record<string, { checked: boolean; isVisible: boolean }> = {};
  isNonTakeoffChecked = true;
  isUnlinkedChecked = true;
  isLinkedChecked = true;
}

export const UNKNOWN_USER = 'Unknown';

export const DEFAULT_LAYER = 'default';
