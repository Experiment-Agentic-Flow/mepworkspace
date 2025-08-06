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
}
