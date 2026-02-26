import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { NavigationSidebarPersistenceService } from '../services/navigation-sidebar-persistence.service';
import * as NavigationActions from './navigation.actions';
import { NavigationEffects } from './navigation.effects';

describe('NavigationEffects', () => {
  let actions$: Observable<Action>;
  let effects: NavigationEffects;
  let navigationSidebarPersistenceService: NavigationSidebarPersistenceService;

  beforeEach(() => {
    navigationSidebarPersistenceService = MockService(NavigationSidebarPersistenceService);

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        NavigationEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: NavigationSidebarPersistenceService, useValue: navigationSidebarPersistenceService },
      ],
    });

    effects = TestBed.inject(NavigationEffects);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('persistSidebarState$', () => {
    [
      { isSidebarExpanded: true, expectedValue: true, description: 'expanded' },
      { isSidebarExpanded: false, expectedValue: false, description: 'collapsed' },
    ].forEach(({ isSidebarExpanded, expectedValue, description }) => {
      it(`should call NavigationSidebarPersistenceService.saveSidebarState when sidebar is ${description}`, () => {
        // Arrange
        const saveSidebarStateSpy = jest.spyOn(navigationSidebarPersistenceService, 'saveSidebarState');
        actions$ = of(NavigationActions.setIsSidebarExpanded({ isSidebarExpanded }));

        // Act
        effects.persistSidebarState$.subscribe();

        // Assert
        expect(saveSidebarStateSpy).toHaveBeenCalledWith({
          isSidebarExpanded: expectedValue,
          isSidebarExpandedOverride: expectedValue,
        });
      });
    });

    it('should persist state correctly for multiple consecutive toggles', () => {
      // Arrange
      const saveSidebarStateSpy = jest.spyOn(navigationSidebarPersistenceService, 'saveSidebarState');
      const actions = [
        NavigationActions.setIsSidebarExpanded({ isSidebarExpanded: true }),
        NavigationActions.setIsSidebarExpanded({ isSidebarExpanded: false }),
        NavigationActions.setIsSidebarExpanded({ isSidebarExpanded: true }),
      ];

      // Act & Assert
      actions.forEach((action, index) => {
        actions$ = of(action);
        effects.persistSidebarState$.subscribe();

        expect(saveSidebarStateSpy).toHaveBeenNthCalledWith(index + 1, {
          isSidebarExpanded: action.isSidebarExpanded,
          isSidebarExpandedOverride: action.isSidebarExpanded,
        });
      });

      expect(saveSidebarStateSpy).toHaveBeenCalledTimes(3);
    });
  });
});
