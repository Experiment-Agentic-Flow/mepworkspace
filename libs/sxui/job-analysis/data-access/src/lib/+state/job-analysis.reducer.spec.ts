import { Action } from '@ngrx/store';

import * as JobAnalysisActions from './job-analysis.actions';
import { jobAnalysisReducer, JobAnalysisState } from './job-analysis.reducer';
import { PriceRequestDetails } from '@hcworkspace/sxui/job-analysis/model';

describe('JobAnalysis Reducer', () => {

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

  const mockRequest1 = {
    flag: true,
    data: crossRefereneceMockData,
  };

  const mockRequest2 = {
    flag: true,
    data: null,
  };

  const mockRequest3 = {
    flag: false,
    data: null,
  };

  describe('edit popup', () => {
    it('should open cross reference popup', () => {
      const action = JobAnalysisActions.openCrossReferencePopUp({ crossReferencePopUp: mockRequest2 });
      const result = jobAnalysisReducer({ crossReferencePopupVisible: true } as JobAnalysisState, action);
      expect(result.crossReferencePopupVisible).toBeTruthy();
    });

    it('should close cross reference popup', () => {
      const action = JobAnalysisActions.closeCrossReferencePopUp({ crossReferencePopUp: mockRequest3 });
      const result = jobAnalysisReducer({ crossReferencePopupVisible: false } as JobAnalysisState, action);
      expect(result.crossReferencePopupVisible).toBeFalsy();
    });
  });


  describe('cross reference data', () => {
    it('should get cross reference popup data', () => {
      const action = JobAnalysisActions.openCrossReferencePopUp({ crossReferencePopUp: mockRequest1 });

      const result = jobAnalysisReducer(
        { crossReferencePopupVisible: mockRequest1.flag, crossReferencePopupData: mockRequest1.data } as JobAnalysisState,
        action
      );

      expect(result.crossReferencePopupData).toEqual(crossRefereneceMockData);
    });
  });
});
