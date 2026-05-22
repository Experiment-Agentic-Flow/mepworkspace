import { TestBed } from '@angular/core/testing';
import { AccessManagerService } from './access-manager.service';

describe('AccessManagerService', () => {
  let subject: AccessManagerService;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [AccessManagerService],
    });

    subject = TestBed.inject(AccessManagerService);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  it('should initialize forbidden access state with null', () => {
    expect(subject.isAppForbiddenAccess$.value).toBeNull();
  });

  it('should update forbidden access state when setAppForbiddenAccess is called', () => {
    subject.setAppForbiddenAccess(true);
    expect(subject.isAppForbiddenAccess$.value).toBe(true);

    subject.setAppForbiddenAccess(false);
    expect(subject.isAppForbiddenAccess$.value).toBe(false);
  });
});
