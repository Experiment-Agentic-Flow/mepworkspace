export interface ChangeSet {
  fieldName: string;
  value: string;
}

export interface ChangeSetDetails {
  id: string;
  estimateId: string;
  parentId?: string;
  changesets?: ChangeSet[];
  isDeleted?: boolean;
}

export interface ChangeSetUpdateRequest {
  id: string;
  estimateId: string;
  parentId?: string;
  changeset?: ChangeSet;
  isDeleted?: boolean;
  /**
   * SignalR group ID for async delete notifications (3D parent deletions only).
   * Format: {customerId}_{userId}_{estimateId}_DELETE_TAKEOFF_ENTRY
   */
  groupId?: string;
}
