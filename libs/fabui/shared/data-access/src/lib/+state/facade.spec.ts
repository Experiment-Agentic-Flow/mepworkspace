import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { BehaviorSubject, ReplaySubject } from 'rxjs';
import * as DataAccessActions from './actions';
import { ApiErrors, DataAccessFacade } from './facade';

describe('DataAccessFacade', () => {
  let facade: DataAccessFacade;
  let store: MockStore;
  let actions$: ReplaySubject<any>;
  let mockMepAuthenticateFacade: {
    sessionToken$: BehaviorSubject<SessionToken>;
  };

  const initialState = {
    loading: false,
    error: null,
  };

  beforeEach(() => {
    actions$ = new ReplaySubject<any>(1);

    // Create mock MepAuthenticateFacade with sessionToken$ observable
    mockMepAuthenticateFacade = {
      sessionToken$: new BehaviorSubject<SessionToken>(null),
    };

    TestBed.configureTestingModule({
      providers: [
        DataAccessFacade,
        provideMockStore({ initialState }),
        provideMockActions(() => actions$),
        { provide: MepAuthenticateFacade, useValue: mockMepAuthenticateFacade },
      ],
    });

    facade = TestBed.inject(DataAccessFacade);
    store = TestBed.inject(MockStore);

    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Facade Initialization', () => {
    it('should create', () => {
      expect(facade).toBeTruthy();
    });

    it('should initialize picklists observables', () => {
      expect(facade.locationRegionPicklist$).toBeDefined();
      expect(facade.projectTypePicklist$).toBeDefined();
      expect(facade.projectSortPicklist$).toBeDefined();
      expect(facade.buildingTypePicklist$).toBeDefined();
      expect(facade.materialOptionPicklist$).toBeDefined();
      expect(facade.materialTypePicklist$).toBeDefined();
      expect(facade.countryPicklist$).toBeDefined();
      expect(facade.contractTypePicklist$).toBeDefined();
    });

    it('should initialize picklistsRead signal to false', () => {
      expect(facade.picklistsRead()).toBe(false);
    });
  });

  describe('Session Token Subscription', () => {
    it('should initialize sessionToken with null', () => {
      expect(facade.sessionToken).toBeNull();
    });

    it('should update sessionToken when mepAuthenticateFacade emits a new token', () => {
      const mockToken: SessionToken = {
        uuid: 'test-uuid-123',
        expires: '2026-12-31T23:59:59Z',
        accessToken: 'test-access-token-123',
        name: 'Test User',
        email: 'test@example.com',
        roles: ['user'],
        jwt: 'test-jwt-token',
      };

      // Emit new session token
      mockMepAuthenticateFacade.sessionToken$.next(mockToken);

      // Verify property was updated
      expect(facade.sessionToken).toEqual(mockToken);
    });

    it('should update sessionToken multiple times', () => {
      const firstToken: SessionToken = {
        uuid: 'first-uuid',
        expires: '2026-01-01T23:59:59Z',
        accessToken: 'first-access-token',
        name: 'First User',
        email: 'first@example.com',
        roles: ['user'],
        jwt: 'first-jwt-token',
      };

      const secondToken: SessionToken = {
        uuid: 'second-uuid',
        expires: '2026-02-01T23:59:59Z',
        accessToken: 'second-access-token',
        name: 'Second User',
        email: 'second@example.com',
        roles: ['admin'],
        jwt: 'second-jwt-token',
      };

      // First emission
      mockMepAuthenticateFacade.sessionToken$.next(firstToken);
      expect(facade.sessionToken).toEqual(firstToken);

      // Second emission
      mockMepAuthenticateFacade.sessionToken$.next(secondToken);
      expect(facade.sessionToken).toEqual(secondToken);
    });

    it('should handle null session token updates', () => {
      const mockToken: SessionToken = {
        uuid: 'test-uuid',
        expires: '2026-12-31T23:59:59Z',
        accessToken: 'test-access-token',
        name: 'Test User',
        email: 'test@example.com',
        roles: ['user'],
        jwt: 'test-jwt-token',
      };

      // Set a token
      mockMepAuthenticateFacade.sessionToken$.next(mockToken);
      expect(facade.sessionToken).toEqual(mockToken);

      // Clear the token (set to null)
      mockMepAuthenticateFacade.sessionToken$.next(null);
      expect(facade.sessionToken).toBeNull();
    });
  });

  describe('Action Dispatchers', () => {
    it('should dispatch getPicklists action with list names and set picklistsRead signal to true', () => {
      const listNames = ['locationRegion', 'projectType', 'buildingType'];

      expect(facade.picklistsRead()).toBe(false);

      facade.getPicklists(listNames);

      expect(facade.picklistsRead()).toBe(true);
      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.getPicklists({ listNames }));
    });

    it('should dispatch getPicklists action with empty list', () => {
      const listNames: string[] = [];

      facade.getPicklists(listNames);

      expect(facade.picklistsRead()).toBe(true);
      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.getPicklists({ listNames }));
    });

    it('should dispatch getPicklists action with single list name', () => {
      const listNames = ['contractType'];

      facade.getPicklists(listNames);

      expect(facade.picklistsRead()).toBe(true);
      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.getPicklists({ listNames }));
    });
  });

  describe('API Error Management', () => {
    it('should clear API errors when clearApiErrors is called', () => {
      // Set initial error state
      const mockError: ApiErrors = {
        title: 'Test Error',
        errors: { key: 'field1', value: ['Error message 1', 'Error message 2'] },
      };
      facade.apiErrors.set(mockError);

      // Verify error was set
      expect(facade.apiErrors()).toEqual(mockError);

      // Clear errors
      facade.clearApiErrors();

      // Verify errors are cleared
      expect(facade.apiErrors()).toBeNull();
    });

    it('should handle clearing errors when apiErrors is already null', () => {
      // Ensure apiErrors is null
      expect(facade.apiErrors()).toBeNull();

      // Clear errors (should not throw)
      facade.clearApiErrors();

      // Verify still null
      expect(facade.apiErrors()).toBeNull();
    });
  });
});
