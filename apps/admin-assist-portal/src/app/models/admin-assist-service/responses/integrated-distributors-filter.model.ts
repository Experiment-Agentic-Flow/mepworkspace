export class IntegratedDistributorsFilters {
  generalCompanyFilter: string | null = null;
  companyName: string | null = null;
  parentCompanyName: string | null = null;
  companyId: number | null = null;
  parentCompanyId: number | null = null;
  isIntegratedForPricing: boolean | null = null;
  isIntegratedForProcurement: boolean | null = null;
  itemConfigurationLastProcessedDateTimeUtc: { startDate: Date, endDate: Date } | null = null;
  directConnectUrl: string | null = null;
  directConnectCheckDistributorItems: boolean | null = null;
  directConnectEnabled: boolean | null = null;
  directConnectUseBoomi: boolean | null = null;
  directConnectMethod: string | null = null;
  directConnectUseParentProfile: boolean | null = null;
  directConnectRelationshipsCount: number | null = null;
  priceFileRelationshipsCount: number | null = null;
  checkParentDuringSXItemMatch: boolean | null = null;
  sxProEnabled: boolean | null = null;
  transactionalBillingEnabled: boolean | null = null;

  static readonly types: Record<keyof IntegratedDistributorsFilters, 'string' | 'number' | 'boolean' | 'date'> = {
    generalCompanyFilter: 'string',
    companyName: 'string',
    parentCompanyName: 'string',
    companyId: 'number',
    parentCompanyId: 'number',
    isIntegratedForPricing: 'boolean',
    isIntegratedForProcurement: 'boolean',
    itemConfigurationLastProcessedDateTimeUtc: 'date',
    directConnectUrl: 'string',
    directConnectCheckDistributorItems: 'boolean',
    directConnectEnabled: 'boolean',
    directConnectUseBoomi: 'boolean',
    directConnectMethod: 'string',
    directConnectUseParentProfile: 'boolean',
    directConnectRelationshipsCount: 'number',
    priceFileRelationshipsCount: 'number',
    checkParentDuringSXItemMatch: 'boolean',
    sxProEnabled: 'boolean',
    transactionalBillingEnabled: 'boolean'
  };
}