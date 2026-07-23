export class IntegratedDistributor {
  companyName: string;
  parentCompanyName: string;
  companyId: number;
  parentCompanyId: number;
  isIntegratedForPricing: boolean;
  isIntegratedForProcurement: boolean;
  directConnectCheckDistributorItems: boolean;
  directConnectEnabled: boolean;
  directConnectUseBoomi: boolean;
  directConnectMethod: string;
  directConnectUseParentProfile: boolean;
  directConnectRelationshipsCount: number;
  priceFileRelationshipsCount: number;
  checkParentDuringSXItemMatch: boolean;
  sxProEnabled: boolean;
  transactionalBillingEnabled: boolean;
  directConnectUrl: string;
  itemConfigurationLastProcessedDateTimeUtc: string;

  constructor(row: any[], map: { [key: string]: number }) {
    this.companyName = row[map['CompanyName']];
    this.parentCompanyName = row[map['ParentCompanyName']];
    this.companyId = row[map['CompanyId']];
    this.parentCompanyId = row[map['ParentCompanyId']];
    this.isIntegratedForPricing = row[map['IsIntegratedForPricing']];
    this.isIntegratedForProcurement = row[map['IsIntegratedForProcuement']];
    this.directConnectCheckDistributorItems = row[map['DirectConnectCheckDistributorItems']];
    this.directConnectEnabled = row[map['DirectConnectEnabled']];
    this.directConnectUseBoomi = row[map['DirectConnectUseBoomi']];
    this.directConnectMethod = row[map['DirectConnectMethod']];
    this.directConnectUseParentProfile = row[map['DirectConnectUseParentProfile']];
    this.directConnectRelationshipsCount = row[map['DirectConnectRelationshipsCount']];
    this.priceFileRelationshipsCount = row[map['PriceFileRelationshipsCount']];
    this.checkParentDuringSXItemMatch = row[map['CheckParentDuringSXItemMatch']];
    this.sxProEnabled = row[map['SXProEnabled']];
    this.transactionalBillingEnabled = row[map['TransactionalBillingEnabled']];
    this.directConnectUrl = row[map['DirectConnectUrl']];
    this.itemConfigurationLastProcessedDateTimeUtc = row[map['ItemConfigurationLastProcessedDateTimeUtc']];
  }
}
