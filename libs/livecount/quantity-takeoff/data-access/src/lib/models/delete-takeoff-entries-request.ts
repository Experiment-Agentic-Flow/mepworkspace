import { ConnectFileItem } from "./connect-file-data.interface";

export interface DeleteTakeoffEntriesRequest {
  estimateId: string;
  deletionEntries: DeletionDetail[];
  updatedParents: ConnectFileItem[];
  groupId: string;
  transactionId: string;
}

export interface TakeoffEntryIdentifier {
  id: string;
  parentId: string;
}

export interface DeletionDetail {
  deletionType: DeletionType;
  takeoffEntryIdentifiers: TakeoffEntryIdentifier[];
}

export enum DeletionType {
  ManualTakeoff,
  ChangeSet,
}
