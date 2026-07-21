export interface DistributorProfile {
  isNationalDistributor: boolean;
  supplierXchangeParticipationType: string;
  checkParentDuringSXItemMatch: boolean;
  xRefMatchType: string;
  sxProEnabled: boolean;
  transactionalBillingEnabled: boolean;
  isIntegratedForPricing: boolean;
  isIntegratedForProcurement: boolean;
  directConnectEnabled: boolean;
  directConnectUseParentProfile: boolean;
  directConnectUseBoomi: boolean;
  directConnectMethodType: string;
  directConnectUrl: string;
  directConnectSender: string;
  directConnectReceiver: string;
  directConnectCheckDistributorItems: boolean;
  directConnectEncryptionMethodType: string;
  directConnectEncryptionKey: string;
  directConnectRequestBatchSize: number;
  directConnectUniqueRequestIdsForBatch: boolean;
}
