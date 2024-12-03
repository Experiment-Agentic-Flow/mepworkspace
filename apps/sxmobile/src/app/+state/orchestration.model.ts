export interface SyncTSOAccountPayload {
  accountId: string | number;
  accountName: string;
  emsCoreFeatures: string[];
  emsFeatures?: string[];
}
