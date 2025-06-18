import '@hcworkspace/shared/testing/utilities/jest-extensions';

class MepToastService {
  error() {}
  success() {}
}
jest.mock('@hcworkspace/shared/user-interface/mep-toast', () => ({
  MepToastService,
}));
