import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { NavigationSidebarState, UserNavigationSidebarMap } from '@hcworkspace/shared/application/navigation/model';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { take } from 'rxjs/operators';
import {
  NAVIGATION_SIDEBAR_STATE_STORAGE_KEY,
  NavigationSidebarPersistenceService,
} from './navigation-sidebar-persistence.service';

describe('NavigationSidebarPersistenceService', () => {
  let service: NavigationSidebarPersistenceService;
  let authenticateApi: AuthenticateApi;
  let localStorageService: LocalStorageService;
  let userIdSubject: BehaviorSubject<string>;

  const TEST_USER_ID = 'test-user-123';
  const STORAGE_KEY = NAVIGATION_SIDEBAR_STATE_STORAGE_KEY;

  // Test data
  const mockSidebarStateMap: UserNavigationSidebarMap = {
    [TEST_USER_ID]: {
      isSidebarExpanded: true,
      isSidebarExpandedOverride: true,
    },
    'other-user': {
      isSidebarExpanded: false,
      isSidebarExpandedOverride: false,
    },
  };

  beforeEach(() => {
    // Initialize userId observable
    userIdSubject = new BehaviorSubject<string>(TEST_USER_ID);

    // Mock AuthenticateApi with both signal and observable
    authenticateApi = MockService(AuthenticateApi, {
      userId: signal(TEST_USER_ID),
      userId$: userIdSubject.asObservable(),
    });

    // Mock LocalStorageService
    localStorageService = MockService(LocalStorageService);

    TestBed.configureTestingModule({
      providers: [
        NavigationSidebarPersistenceService,
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: LocalStorageService, useValue: localStorageService },
      ],
    });

    service = TestBed.inject(NavigationSidebarPersistenceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('saveSidebarState', () => {
    it('should create a new entry when no data exists in storage', () => {
      // Arrange
      const localStorageService = TestBed.inject(LocalStorageService);
      const localStorageSetSpy = jest.spyOn(localStorageService, 'set');
      jest.spyOn(localStorageService, 'get').mockReturnValue(null);
      const newState: NavigationSidebarState = {
        isSidebarExpanded: true,
        isSidebarExpandedOverride: true,
      };
      const expectedSidebarStateMap: UserNavigationSidebarMap = {
        [TEST_USER_ID]: newState,
      };

      // Act
      service.saveSidebarState(newState);

      // Assert
      expect(localStorageSetSpy).toHaveBeenCalledWith(STORAGE_KEY, expectedSidebarStateMap);
    });

    it('should update an existing entry if user already exists', () => {
      // Arrange
      const localStorageService = TestBed.inject(LocalStorageService);
      const localStorageSetSpy = jest.spyOn(localStorageService, 'set');
      const initialData: UserNavigationSidebarMap = {
        [TEST_USER_ID]: {
          isSidebarExpanded: false,
          isSidebarExpandedOverride: false,
        },
      };
      jest.spyOn(localStorageService, 'get').mockReturnValue(initialData);
      const updatedState: NavigationSidebarState = {
        isSidebarExpanded: true,
        isSidebarExpandedOverride: true,
      };

      // Act
      service.saveSidebarState(updatedState);

      // Assert
      expect(localStorageSetSpy).toHaveBeenCalledWith(STORAGE_KEY, {
        [TEST_USER_ID]: updatedState,
      });
    });

    it('should add a new user entry without affecting existing users', () => {
      // Arrange
      const localStorageService = TestBed.inject(LocalStorageService);
      const localStorageSetSpy = jest.spyOn(localStorageService, 'set');
      const initialData: UserNavigationSidebarMap = {
        'other-user': {
          isSidebarExpanded: false,
          isSidebarExpandedOverride: false,
        },
      };
      jest.spyOn(localStorageService, 'get').mockReturnValue(initialData);
      const newState: NavigationSidebarState = {
        isSidebarExpanded: true,
        isSidebarExpandedOverride: true,
      };

      // Act
      service.saveSidebarState(newState);

      // Assert
      expect(localStorageSetSpy).toHaveBeenCalledWith(STORAGE_KEY, {
        'other-user': {
          isSidebarExpanded: false,
          isSidebarExpandedOverride: false,
        },
        [TEST_USER_ID]: newState,
      });
    });

    it('should not save if userId is not available', () => {
      // Arrange
      const localStorageService = TestBed.inject(LocalStorageService);
      const authenticateApi = TestBed.inject(AuthenticateApi);
      const localStorageSetSpy = jest.spyOn(localStorageService, 'set');
      // Mock userId as empty/null
      (authenticateApi.userId as any) = signal('');
      const newState: NavigationSidebarState = {
        isSidebarExpanded: true,
        isSidebarExpandedOverride: true,
      };

      // Act
      service.saveSidebarState(newState);

      // Assert
      expect(localStorageSetSpy).not.toHaveBeenCalled();
    });
  });

  describe('getSidebarState', () => {
    it('should return null when no data exists in storage', (done) => {
      // Arrange
      jest.spyOn(localStorageService, 'get').mockReturnValue(null);

      // Act
      service
        .getSidebarState()
        .pipe(take(1))
        .subscribe((result) => {
          // Assert
          expect(result).toBeNull();
          expect(localStorageService.get).toHaveBeenCalledWith(STORAGE_KEY);
          done();
        });
    });

    it('should return the sidebar state for the current user', (done) => {
      // Arrange
      jest.spyOn(localStorageService, 'get').mockReturnValue(mockSidebarStateMap);

      // Act
      service
        .getSidebarState()
        .pipe(take(1))
        .subscribe((result) => {
          // Assert
          expect(result).toEqual({
            isSidebarExpanded: true,
            isSidebarExpandedOverride: true,
          });
          expect(localStorageService.get).toHaveBeenCalledWith(STORAGE_KEY);
          done();
        });
    });

    it('should return null when current user has no saved state', (done) => {
      // Arrange
      const dataWithoutCurrentUser: UserNavigationSidebarMap = {
        'other-user': {
          isSidebarExpanded: false,
          isSidebarExpandedOverride: false,
        },
      };
      jest.spyOn(localStorageService, 'get').mockReturnValue(dataWithoutCurrentUser);

      // Act
      service
        .getSidebarState()
        .pipe(take(1))
        .subscribe((result) => {
          // Assert
          expect(result).toBeNull();
          done();
        });
    });

    it('should wait for userId to be available before emitting', (done) => {
      // Arrange
      userIdSubject.next(''); // Reset to empty userId
      jest.spyOn(localStorageService, 'get').mockReturnValue(mockSidebarStateMap);

      // Act
      service
        .getSidebarState()
        .pipe(take(1))
        .subscribe((result) => {
          // Assert - should only emit once userId is set
          expect(result).toEqual({
            isSidebarExpanded: true,
            isSidebarExpandedOverride: true,
          });
          done();
        });

      // Simulate userId becoming available after subscription
      setTimeout(() => {
        userIdSubject.next(TEST_USER_ID);
      }, 10);
    });
  });
});
