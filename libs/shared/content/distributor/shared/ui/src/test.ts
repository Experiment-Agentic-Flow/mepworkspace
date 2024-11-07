import '@hcworkspace/shared/testing/utilities/jest-extensions';

jest.mock('devextreme-angular', () => {
  return {
    DxTemplateModule: {}
  };
});
