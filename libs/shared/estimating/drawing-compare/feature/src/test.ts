import 'jest-preset-angular/setup-jest';

jest.mock('@trimble-creator/assembly', () => {
  return {
    __esModule: true,
  };
});
