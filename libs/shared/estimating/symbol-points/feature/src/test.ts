import 'jest-preset-angular/setup-jest';

jest.mock('vectortracer', () => {
  return {
    __esModule: true,
  };
});
