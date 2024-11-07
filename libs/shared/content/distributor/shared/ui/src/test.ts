import 'jest-preset-angular/setup-jest';

jest.mock('devextreme-angular', () => {
  return {
    DxTemplateModule: {}
  };
});
