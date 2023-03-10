import * as JobAnalysisSelectors from './job-analysis.selectors';
import { JobAnalysisPartialState, initialJobAnalysisState } from './job-analysis.reducer';
import { PriceRequestDetails } from '@hcworkspace/sxui/job-analysis/model';
describe('JobAnalysis Selectors', () => {
  let state: JobAnalysisPartialState;
  const crossRefereneceMockData = {
    qty: 2314,
    reqUpc: 119,
    reqManufacturer: "Industry-1",
    reqManufacturerCatalogCode: "ABCD",
    alt: 100,
    resUpc: 12345,
    resManufacturer: "ArlingtonIndustries",
    resManufacturerCatalogCode: "SG38",
    description: "1/8 Saddle Grip",
    price: "$54.84",
    uom: "M",
    matchStatus: "Main Price",
    responseStatus: "Alternate Match"
  } as PriceRequestDetails;

  describe('isEditPopupVisible', () => {
    it('should return popup visibleflag', () => {
      state = {
        jobAnalysis: {
          ...initialJobAnalysisState,
          crossReferencePopUpVisible: true
        }
      }
      const result = JobAnalysisSelectors.iscrossReferencePopUpVisible(state);
      expect(result).toEqual(true);
    });
  });

  describe('getRelationShipData', () => {
    it('should return edit relationship popup data', () => {
      state = {
        jobAnalysis: {
          ...initialJobAnalysisState,
          crossReferencePopUpData: crossRefereneceMockData,
        },
      };
      const result = JobAnalysisSelectors.getCrossReferenceData(state);
      expect(result).toEqual(crossRefereneceMockData);
    });
  });
});
