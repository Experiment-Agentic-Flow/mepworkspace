export interface UnlinkTakeoffId {
  takeoffId: string;
  /** Optionally specifies an id to only delete groups with this group id or multi page id. */
  groupId?: string;
}
