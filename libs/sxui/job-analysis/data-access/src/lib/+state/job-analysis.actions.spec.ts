import * as JobAnalysisActions from './job-analysis.actions';

describe('Manage Contractors Actions', () => {

  it('should return open Cross Reference popup action', () => {
    expect(JobAnalysisActions.openCrossReferencePopUp.type).toEqual('[JobAnalysis/API] Open Cross Reference Popup');
  });

  it('should return close Cross Reference popup action', () => {
    expect(JobAnalysisActions.closeCrossReferencePopUp.type).toEqual(
      '[JobAnalysis/API] Close Cross Reference Popup'
    );
  });

  it('should return open Import Cross Reference popup action', () => {
    expect(JobAnalysisActions.openImportCrossReferencePopUp.type).toEqual('[JobAnalysis/API] Open Import Cross Reference Popup');
  });

  it('should return close Import Cross Reference popup action', () => {
    expect(JobAnalysisActions.closeImportCrossReferencePopUp.type).toEqual(
      '[JobAnalysis/API] Close Import Cross Reference Popup'
    );
  });

  it('should return Set selected price request id action', () => {
    expect(JobAnalysisActions.setSelectedPriceRequestId.type).toEqual(
      '[JobAnalysis/API] Set selected price request id'
    );
  });
});
