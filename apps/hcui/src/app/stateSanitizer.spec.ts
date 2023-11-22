import { stateSanitizer } from './stateSanitizer';

it('should sanitize the state objects', () => {
  const originalState = {
    customer: {
      list: true,
    },
    estimates: {
      loadedEstimates: true,
      allEstimatesInfo: true,
    },
    drawings: {
      scales: true,
    },
    workBreakdownStructures: {
      customerTrees: true,
      wbsReferenceDataList: true,
    },
    annotations: {
      annotationGroups: true,
    },
    scales: {
      scales: true,
    },
    styles: {
      companyStyles: true,
      jobStyles: true,
    },
  };
  const result = {
    customer: {
      list: undefined,
    },
    estimates: {
      loadedEstimates: undefined,
      allEstimatesInfo: undefined,
    },
    drawings: {
      scales: undefined,
    },
    workBreakdownStructures: {
      customerTrees: undefined,
      wbsReferenceDataList: undefined,
    },
    annotations: {
      annotationGroups: undefined,
    },
    scales: {
      scales: undefined,
    },
    styles: {
      companyStyles: undefined,
      jobStyles: undefined,
    },
  };

  const sanitizeState = stateSanitizer(originalState);
  expect(sanitizeState).toEqual(jasmine.objectContaining(result));
});
