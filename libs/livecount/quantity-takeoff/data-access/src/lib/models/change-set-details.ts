export interface ChangeSetItem {
  FieldName: string;
  Value: string;
}

export interface ChangeSetDetails {
  id: string;
  estimateId: string;
  parentId?: string;
  changeSet: ChangeSetItem[];
}
