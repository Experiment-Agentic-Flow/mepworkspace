import { ExtractFieldEnum } from '../models/admin-assist-service/enums/extract-field-type.enum';
import { IntegratedDistributor } from '../models/admin-assist-service/responses/integrated-distributor.model';
import { ReportExtractField } from '../models/admin-assist-service/responses/report-extract-field.model';
import { ReportResultsSet } from '../models/admin-assist-service/responses/report-results-set.model';
import { ReportResults } from '../models/admin-assist-service/responses/report-results.model';
import { ReportMapper } from './report-mapper.util';

describe('ReportMapper', () => {
  let mockResultSet = {
    fields: [
      { name: 'CompanyName', type: ExtractFieldEnum.String },
      { name: 'ParentCompanyName', type: ExtractFieldEnum.String },
      { name: 'CompanyId', type: ExtractFieldEnum.Int },
      { name: 'ParentCompanyId', type: ExtractFieldEnum.Int },
      { name: 'IsIntegratedForPricing', type: ExtractFieldEnum.Boolean },
      { name: 'IsIntegratedForProcuement', type: ExtractFieldEnum.Boolean },
      { name: 'DirectConnectCheckDistributorItems', type: ExtractFieldEnum.Boolean },
      { name: 'DirectConnectEnabled', type: ExtractFieldEnum.Boolean },
      { name: 'DirectConnectUseBoomi', type: ExtractFieldEnum.Boolean },
      { name: 'DirectConnectMethod', type: ExtractFieldEnum.String },
      { name: 'DirectConnectUseParentProfile', type: ExtractFieldEnum.Boolean },
      { name: 'DirectConnectRelationshipsCount', type: ExtractFieldEnum.Int },
      { name: 'PriceFileRelationshipsCount', type: ExtractFieldEnum.Int },
      { name: 'CheckParentDuringSXItemMatch', type: ExtractFieldEnum.Boolean },
      { name: 'SXProEnabled', type: ExtractFieldEnum.Boolean },
      { name: 'TransactionalBillingEnabled', type: ExtractFieldEnum.Boolean },
      { name: 'DirectConnectUrl', type: ExtractFieldEnum.String },
      { name: 'ItemConfigurationLastProcessedDateTimeUtc', type: ExtractFieldEnum.DateTime },
    ] as ReportExtractField[],
    rows: [
      [
        'Test Company',
        'Test Parent Company',
        1234,
        12345,
        true,
        true,
        false,
        true,
        false,
        'Direct Connect Method',
        true,
        10,
        10,
        false,
        true,
        false,
        'https://test-url.com',
        '2024-03-20T10:30:00Z',
      ],
    ],
  } as ReportResultsSet;

  let mockIntegratedDistributor = {
    companyName: 'Test Company',
    parentCompanyName: 'Test Parent Company',
    companyId: 1234,
    parentCompanyId: 12345,
    isIntegratedForPricing: true,
    isIntegratedForProcurement: true,
    directConnectCheckDistributorItems: false,
    directConnectEnabled: true,
    directConnectUseBoomi: false,
    directConnectMethod: 'Direct Connect Method',
    directConnectUseParentProfile: true,
    directConnectRelationshipsCount: 10,
    priceFileRelationshipsCount: 10,
    checkParentDuringSXItemMatch: false,
    sxProEnabled: true,
    transactionalBillingEnabled: false,
    directConnectUrl: 'https://test-url.com',
    itemConfigurationLastProcessedDateTimeUtc: '2024-03-20T10:30:00Z',
  } as IntegratedDistributor;

  it('should correctly map raw report results to IntegratedDistributor objects for single set', () => {
    const mockReportResult = { resultSets: [mockResultSet] } as ReportResults;
    const integratedDistributorsExpectedResult = [mockIntegratedDistributor];
    const result = ReportMapper.mapResult(mockReportResult, IntegratedDistributor);

    expect(result.length).toBe(1);
    expect(result).toEqual(integratedDistributorsExpectedResult);
  });

  it('should correctly map raw report results to IntegratedDistributor objects for multiple sets', () => {
    const mockReportResult = { resultSets: [mockResultSet, mockResultSet] } as ReportResults;
    const integratedDistributorsExpectedResult = [[mockIntegratedDistributor], [mockIntegratedDistributor]];
    const result = ReportMapper.mapResult(mockReportResult, [IntegratedDistributor, IntegratedDistributor]);

    expect(result.length).toBe(2);
    expect(result).toEqual(integratedDistributorsExpectedResult);
  });

  it('should return raw rows and log a warning when a result set index has no corresponding mapping class', () => {
    const mockReportResult = { resultSets: [mockResultSet, mockResultSet] } as ReportResults;
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

    const expected = [[mockIntegratedDistributor], mockResultSet.rows];

    const result = ReportMapper.mapResult(mockReportResult, [IntegratedDistributor]);

    expect(result).toEqual(expected);
    expect(consoleSpy).toHaveBeenCalledWith(`No mapping class provided for result set index 1`);

    consoleSpy.mockRestore();
  });
});
