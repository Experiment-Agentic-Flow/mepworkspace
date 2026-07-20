import { UserAppDataViewModel } from './user-app-data-view-model';

describe('UserAppDataViewModel', () => {
  // COVERAGE_ONLY
  it('should create', () => {
    // Just for coverage; TODO: add details
    const vm = new UserAppDataViewModel();
    const dto = vm.toDto();
    expect(dto).toBeDefined();
    vm.loadFromDto(dto);
  });
});

describe('UserAppDataViewModel - DTO mapping', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('toDto', () => {
    it('should return a dto with id and value when properties are set', () => {
      const vm = new UserAppDataViewModel();
      vm.id = 'setting-123';
      vm.value = { theme: 'dark' };

      const dto = vm.toDto();

      expect(dto.id).toBe('setting-123');
      expect(dto.value).toEqual({ theme: 'dark' });
    });

    it('should return a dto with undefined id and value when properties are not initialized', () => {
      const vm = new UserAppDataViewModel();

      const dto = vm.toDto();

      expect(dto.id).toBeUndefined();
      expect(dto.value).toBeUndefined();
    });

    it('should return a new dto object each time when toDto is called', () => {
      const vm = new UserAppDataViewModel();
      vm.id = 'abc';
      vm.value = 42;

      const dto1 = vm.toDto();
      const dto2 = vm.toDto();

      expect(dto1).not.toBe(dto2);
      expect(dto1).toEqual(dto2);
    });
  });

  describe('loadFromDto', () => {
    it('should set id from dto when loadFromDto is called', () => {
      const vm = new UserAppDataViewModel();
      const dto = { id: 'user-pref-42', value: 'some-value' } as any;

      vm.loadFromDto(dto);

      expect(vm.id).toBe('user-pref-42');
    });

    it('should set value to the entire dto object when loadFromDto is called', () => {
      const vm = new UserAppDataViewModel();
      const dto = { id: 'pref-1', value: 'original-value' } as any;

      vm.loadFromDto(dto);

      expect(vm.value).toBe(dto);
    });

    it('should overwrite existing id and value when loadFromDto is called with new dto', () => {
      const vm = new UserAppDataViewModel();
      vm.id = 'old-id';
      vm.value = 'old-value';
      const dto = { id: 'new-id', value: 'new-value' } as any;

      vm.loadFromDto(dto);

      expect(vm.id).toBe('new-id');
      expect(vm.value).toBe(dto);
    });
  });

  describe('toDto and loadFromDto round-trip', () => {
    it('should preserve id through a toDto and loadFromDto cycle when value is not mutated', () => {
      const vm = new UserAppDataViewModel();
      vm.id = 'round-trip-id';
      vm.value = 'some-data';

      const dto = vm.toDto();
      const vm2 = new UserAppDataViewModel();
      vm2.loadFromDto(dto);

      expect(vm2.id).toBe('round-trip-id');
    });
  });
});
