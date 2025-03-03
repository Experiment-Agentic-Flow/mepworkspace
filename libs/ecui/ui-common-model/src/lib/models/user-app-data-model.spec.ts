import { UserAppDataViewModel } from './models.model';

describe('UserAppDataViewModel', () => {
    it('should create', () => {
        // Just for coverage; TODO: add details
        const vm = new UserAppDataViewModel();
        const dto = vm.toDto();
        expect(dto).toBeDefined();
        vm.loadFromDto(dto);
    });
});