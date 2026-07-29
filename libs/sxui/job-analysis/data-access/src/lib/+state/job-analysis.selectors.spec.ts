import * as JobAnalysisSelectors from './job-analysis.selectors';
import { initialJobAnalysisState, JobAnalysisPartialState } from './job-analysis.reducer';
import { JobDetails, PriceRequestDetails } from '@hcworkspace/sxui/job-analysis/model';

describe('JobAnalysis Selectors', () => {
  let state: JobAnalysisPartialState;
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
          quantity: '80',
        },
        response: {
          source: 'source',
          identifier: 'identifier',
          manufacturerName: 'manufacturerName',
          manufacturerCatalogCode: 'manufacturerCatalogCode',
          itemDescription: 'itemDescription',
          price: '124',
          uom: 'uom',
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
            uom: 'uom',
          },
        ],
      },
    ],
  };

  describe('isEditPopupVisible', () => {
    it('should return popup visibleflag', () => {
      state = {
        jobAnalysis: {
          ...initialJobAnalysisState,
          crossReferencePopUpVisible: true,
        },
      };
      const result = JobAnalysisSelectors.iscrossReferencePopUpVisible(state);
      expect(result).toEqual(true);
    });
  });

  describe('getRelationshipData', () => {
    it('should return edit relationship popup data', () => {
      state = {
        jobAnalysis: {
          ...initialJobAnalysisState,
          crossReferencePopUpData: crossReferenceMockData,
        },
      };
      const result = JobAnalysisSelectors.getCrossReferenceData(state);
      expect(result).toEqual(crossReferenceMockData);
    });
  });

  describe('isImportCrossReferencePopUpVisible', () => {
    it('should return popup visibleflag', () => {
      state = {
        jobAnalysis: {
          ...initialJobAnalysisState,
          importCrossReferencePopUpVisible: true,
        },
      };
      const result = JobAnalysisSelectors.isImportCrossReferencePopUpVisible(state);
      expect(result).toEqual(true);
    });
  });

  describe('getImportCrossReferenceData', () => {
    it('should return import reference popup data', () => {
      state = {
        jobAnalysis: {
          ...initialJobAnalysisState,
          importCrossReferencePopUpData: importCrossReferenceMockupData,
        },
      };
      const result = JobAnalysisSelectors.getImportCrossReferenceData(state);
      expect(result).toEqual(importCrossReferenceMockupData);
    });
  });

  describe('jobsByPriceRequestId', () => {
    it('should return jobs by price request id', () => {
      state = {
        jobAnalysis: {
          ...initialJobAnalysisState,
          jobs: jobsResponseMockData,
        },
      };
      const result = JobAnalysisSelectors.getJobsByPriceRequestId(state);
      expect(result).toEqual(jobsResponseMockData);
    });
    it('should return jobs by price request id error message', () => {
      const errorMessage = 'Failed to load jobs';
      state = {
        jobAnalysis: {
          ...initialJobAnalysisState,
          errorMessage,
        },
      };
      const result = JobAnalysisSelectors.getJobsByPriceRequestIdErrorMessage(state);
      expect(result).toEqual(errorMessage);
    });
    it('should return selected priceRequestId', () => {
      const priceRequestId = 'priceRequestId';
      state = {
        jobAnalysis: {
          ...initialJobAnalysisState,
          selectedPriceRequestId: priceRequestId,
        },
      };
      const result = JobAnalysisSelectors.getSelectedPriceRequestId(state);
      expect(result).toEqual(priceRequestId);
    });
  });
});
