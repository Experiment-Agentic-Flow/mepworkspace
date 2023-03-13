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
});
