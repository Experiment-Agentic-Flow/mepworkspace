import { AuthGuard } from './auth-guard';
import { StateService } from '../services/state.service';
import { StorageService } from '../services/storage.service';

describe('AuthGuard', () => {
  it('should create an instance', () => {
    const stateService = new StateService();
    const storageService = new StorageService();
    expect(new AuthGuard(stateService, storageService)).toBeTruthy();
  });

  // FIX ME: this test should be depricated once the canActivate method is implemented
  it('should return true', () => {
    const stateService = new StateService();
    const storageService = new StorageService();
    const authGuard = new AuthGuard(stateService, storageService);
    expect(authGuard.canActivate()).toBe(true);
  });
});
