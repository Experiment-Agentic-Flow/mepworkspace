import { ConnectFileItem } from "./connect-file-data.interface";

export interface DeleteTakeoffEntriesRequest {
  estimateId: string;
  deletions: DeletionItem[];
  updatedParents: ConnectFileItem[];
  groupId: string;
  transactionId: string;
}

export interface TakeoffEntryIdentifier {
  id: string;
  parentId: string;
}

export interface DeletionItem {
  deletionType: DeletionType;
  takeoffEntryIdentifiers: TakeoffEntryIdentifier[];
}

export enum DeletionType {
  ManualTakeoff,
  ChangeSet,
}
