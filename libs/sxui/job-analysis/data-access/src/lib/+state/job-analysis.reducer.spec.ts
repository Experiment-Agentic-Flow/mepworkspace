import * as JobAnalysisActions from './job-analysis.actions';
import { jobAnalysisReducer, JobAnalysisState } from './job-analysis.reducer';
import { JobDetails, PriceRequestDetails } from '@hcworkspace/sxui/job-analysis/model';

describe('JobAnalysis Reducer', () => {
  const crossReferenceMockData = {
    qty: 2314,
    reqUpc: 119,
    reqManufacturer: 'Industry-1',
    reqManufacturerCatalogCode: 'ABCD',
    alt: 100,
    resUpc: 12345,
    resManufacturer: 'ArlingtonIndustries',
    resManufacturerCatalogCode: 'SG38',
    description: '1/8 Saddle Grip',
    price: 54,
    uom: 'M',
    matchStatus: 'Main Price',
    responseStatus: 'Alternate Match',
  } as PriceRequestDetails;

  const importCrossReferenceMockupData = {
    id: '4232132321',
    branch: 'Trade Service Dispatch1',
    requestType: 'Quotes',
    requested: '2020-04-30T02:15:12.356Z',
    contractor: 'Contractor Name',
    requestedBy: 'user1',
    priceColumn: 'Price1',
    items: 10,
    mainItem: 11,
    altOnly: 12,
    noPrice: 13,
    noMatch: 14,
    mainItemPercentage: 0,
    altOnlyPercentage: 0,
    noPricePercentage: 0,
    noMatchPercentage: 0,
  } as JobDetails;

  const mockRequest1 = {
    flag: true,
    data: crossReferenceMockData,
  };

  const mockRequest2 = {
    flag: true,
    data: null,
  };

  const mockRequest3 = {
    flag: false,
    data: null,
  };

  const mockRequest4 = {
    flag: true,
    data: importCrossReferenceMockupData,
  }
  describe('edit popup', () => {
    it('should open cross reference popup', () => {
      const action = JobAnalysisActions.openCrossReferencePopUp({ crossReferencePopUp: mockRequest2 });
      const result = jobAnalysisReducer({ crossReferencePopUpVisible: true } as JobAnalysisState, action);
      expect(result.crossReferencePopUpVisible).toBeTruthy();
    });

    it('should close cross reference popup', () => {
      const action = JobAnalysisActions.closeCrossReferencePopUp({ crossReferencePopUp: mockRequest3 });
      const result = jobAnalysisReducer({ crossReferencePopUpVisible: false } as JobAnalysisState, action);
      expect(result.crossReferencePopUpVisible).toBeFalsy();
    });
  });

  describe('import cross reference popup', () => {
    it('should open import cross reference popup', () => {
      const action = JobAnalysisActions.openImportCrossReferencePopUp({ importCrossReferencePopUp: mockRequest2 });
      const result = jobAnalysisReducer({ importCrossReferencePopUpVisible: true } as JobAnalysisState, action);
      expect(result.importCrossReferencePopUpVisible).toBeTruthy();
    });

    it('should close import cross reference popup', () => {
      const action = JobAnalysisActions.closeImportCrossReferencePopUp({ importCrossReferencePopUp: mockRequest3 });
      const result = jobAnalysisReducer({ importCrossReferencePopUpVisible: false } as JobAnalysisState, action);
      expect(result.importCrossReferencePopUpVisible).toBeFalsy();
    });
  });

  describe('cross reference data', () => {
    it('should get cross reference popup data', () => {
      const action = JobAnalysisActions.openCrossReferencePopUp({ crossReferencePopUp: mockRequest1 });

      const result = jobAnalysisReducer(
        {
          crossReferencePopUpVisible: mockRequest1.flag,
          crossReferencePopUpData: mockRequest1.data,
        } as JobAnalysisState,
        action
      );

      expect(result.crossReferencePopUpData).toEqual(crossReferenceMockData);
    });
  });

  describe('import cross reference data', () => {
    it('should get import cross reference popup data', () => {
      const action = JobAnalysisActions.openImportCrossReferencePopUp({ importCrossReferencePopUp: mockRequest4 });

      const result = jobAnalysisReducer(
        {
          importCrossReferencePopUpVisible: mockRequest4.flag,
          importCrossReferencePopUpData: mockRequest4.data,
        } as JobAnalysisState,
        action
      );

      expect(result.importCrossReferencePopUpData).toEqual(importCrossReferenceMockupData);
    });
  });

  describe('getJobsByPriceRequestId', () => {
    const jobsResponseMockData = {
      groupCount: 0,
      summary: null,
      totalCount: 0,
      data: [
        {
          id: 'id',
          priceRequestId: 'priceRequestId',
          request: {
            source: 'source',
            identifier: 'identifier',
            manufacturerName: 'manufacturerName',
            manufacturerCatalogCode: 'manufacturerCatalogCode',
            quantity: '80'
          },
          response: {
            source: 'source',
            identifier: 'identifier',
            manufacturerName: 'manufacturerName',
            manufacturerCatalogCode: 'manufacturerCatalogCode',
            itemDescription: 'itemDescription',
            price: '124',
            uom: 'uom'
          },
          matchStatus: 'Main Price',
          responseStatus: 'responseStatus',
          altItems: [
            {
              source: 'source',
              identifier: 'identifier',
              manufacturerName: 'manufacturerName',
              manufacturerCatalogCode: 'manufacturerCatalogCode',
              itemDescription: 'itemDescription',
              price: '156',
              uom: 'uom'
            }
          ]
        }
      ]
    };

    it('should get jobs by price request id', () => {
      const action = JobAnalysisActions.loadJobsByPriceRequestIdSuccess({ jobs: jobsResponseMockData });

      const result = jobAnalysisReducer(
          { jobs: jobsResponseMockData } as JobAnalysisState,
          action
      );

      expect(result.jobs).toEqual(jobsResponseMockData);
    });

    it('should get jobs by price request id failure', () => {
      const errorMessage = 'Failed to load jobs';
      const action = JobAnalysisActions.loadJobsByPriceRequestIdFailure({ errorMessage });

      const result = jobAnalysisReducer(
          { jobs: jobsResponseMockData } as JobAnalysisState,
          action
      );

      expect(result.errorMessage).toEqual(errorMessage);
    });

    it('should set selected priceRequestId', () => {
      const priceRequestId = 'priceRequestId';
      const action = JobAnalysisActions.setSelectedPriceRequestId({ priceRequestId });

      const result = jobAnalysisReducer(
          { selectedPriceRequestId: priceRequestId } as JobAnalysisState,
          action
      );

      expect(result.selectedPriceRequestId).toEqual(priceRequestId);
    });
  });
});
