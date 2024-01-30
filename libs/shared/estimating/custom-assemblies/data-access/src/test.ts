import 'jest-preset-angular/setup-jest';

jest.mock('@technology/web3d-plugin-assembly', () => {
  return {
    __esModule: true,
  };
});