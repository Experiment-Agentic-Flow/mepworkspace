export interface UnlinkTakeoffId {
  takeoffId: string;
  /** Optionally specifies an id to only delete groups with this measurement id (group id or multi page id). */
  measurementId?: string;
}
