import { UserAppDataViewModel } from './user-app-data-view-model';

describe('UserAppDataViewModel', () => { // COVERAGE_ONLY
  it('should create', () => {
    // Just for coverage; TODO: add details
    const vm = new UserAppDataViewModel();
    const dto = vm.toDto();
    expect(dto).toBeDefined();
    vm.loadFromDto(dto);
  });
});