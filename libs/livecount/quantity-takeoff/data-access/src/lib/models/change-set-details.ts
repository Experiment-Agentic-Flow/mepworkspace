export interface ChangeSetItem {
  fieldName: string;
  value: string;
}

export interface ChangeSetDetails {
  id: string;
  estimateId: string;
  parentId?: string;
  changeset: ChangeSetItem[];
}
