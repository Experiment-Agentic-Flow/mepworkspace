# NgRx Testing Patterns - Best Practices

## Overview

This document defines comprehensive testing patterns for NgRx state management in the mepworkspace. These patterns cover actions, reducers, effects, selectors, and facades, ensuring robust and maintainable test coverage.

---

## Testing Philosophy

### Core Principles

1. **Test behavior, not implementation** - Focus on what the code does, not how it does it
2. **Comprehensive coverage** - Test all actions, reducers, effects, selectors, and facades
3. **Isolation** - Each test should be independent and not rely on others
4. **Clarity** - Test descriptions should clearly state what is being tested
5. **Edge cases** - Test error scenarios, empty states, and boundary conditions

---

## 1. Testing Actions

### Action Test Pattern

```typescript
// libs/fabui/learning/data-access/src/lib/+state/projects.actions.spec.ts
import * as ProjectsActions from './projects.actions';
import { Project } from '../models/project.model';

describe('Projects Actions', () => {
  describe('Load Projects', () => {
    it('should create loadProjects action with correct type', () => {
      const action = ProjectsActions.loadProjects();
      
      expect(action.type).toBe('[Projects] Load Projects');
    });
  });
  
  describe('Load Projects Success', () => {
    it('should create loadProjectsSuccess action with projects payload', () => {
      const projects: Project[] = [
        { id: '1', name: 'Project 1', status: 'active' },
        { id: '2', name: 'Project 2', status: 'active' },
      ];
      
      const action = ProjectsActions.loadProjectsSuccess({ projects });
      
      expect(action.type).toBe('[Projects] Load Projects Success');
      expect(action.projects).toEqual(projects);
      expect(action.projects.length).toBe(2);
    });
    
    it('should handle empty projects array', () => {
      const action = ProjectsActions.loadProjectsSuccess({ projects: [] });
      
      expect(action.projects).toEqual([]);
      expect(action.projects.length).toBe(0);
    });
  });
  
  describe('Load Projects Failure', () => {
    it('should create loadProjectsFailure action with error payload', () => {
      const error = 'Network error';
      const action = ProjectsActions.loadProjectsFailure({ error });
      
      expect(action.type).toBe('[Projects] Load Projects Failure');
      expect(action.error).toBe(error);
    });
    
    it('should handle different error types', () => {
      const errorMessages = [
        'Network timeout',
        '404 Not Found',
        'Unauthorized access',
        ''
      ];
      
      errorMessages.forEach(error => {
        const action = ProjectsActions.loadProjectsFailure({ error });
        expect(action.error).toBe(error);
      });
    });
  });
});
```

### Key Points for Action Tests

- Test that action creators return the correct type
- Verify payload data is correctly passed
- Test with various payload values (empty, null, edge cases)
- Group related actions in `describe` blocks
- Use clear, descriptive test names

---

## 2. Testing Reducers

### Reducer Test Pattern

```typescript
// libs/fabui/learning/data-access/src/lib/+state/projects.reducer.spec.ts
import { reducer, initialState, ProjectsState } from './projects.reducer';
import * as ProjectsActions from './projects.actions';
import { Project } from '../models/project.model';

describe('Projects Reducer', () => {
  describe('Initial State', () => {
    it('should return the initial state when undefined state is provided', () => {
      const action = { type: 'UNKNOWN_ACTION' } as any;
      const result = reducer(undefined, action);
      
      expect(result).toEqual(initialState);
    });
    
    it('should have correct initial state structure', () => {
      expect(initialState).toEqual({
        projects: [],
        selectedProject: null,
        loading: false,
        error: null
      });
    });
  });
  
  describe('Load Projects', () => {
    it('should set loading to true and clear error', () => {
      const action = ProjectsActions.loadProjects();
      const state = reducer(initialState, action);
      
      expect(state.loading).toBe(true);
      expect(state.error).toBeNull();
      expect(state.projects).toEqual([]);
    });
    
    it('should preserve existing projects while loading', () => {
      const existingProjects: Project[] = [
        { id: '1', name: 'Existing Project', status: 'active' }
      ];
      const previousState: ProjectsState = {
        ...initialState,
        projects: existingProjects
      };
      
      const action = ProjectsActions.loadProjects();
      const state = reducer(previousState, action);
      
      expect(state.loading).toBe(true);
      expect(state.projects).toEqual(existingProjects);
    });
  });
  
  describe('Load Projects Success', () => {
    it('should populate projects and set loading to false', () => {
      const projects: Project[] = [
        { id: '1', name: 'Project 1', status: 'active' },
        { id: '2', name: 'Project 2', status: 'active' },
      ];
      const action = ProjectsActions.loadProjectsSuccess({ projects });
      const state = reducer(initialState, action);
      
      expect(state.projects).toEqual(projects);
      expect(state.loading).toBe(false);
      expect(state.error).toBeNull();
    });
    
    it('should replace existing projects', () => {
      const existingProjects: Project[] = [
        { id: '1', name: 'Old Project', status: 'active' }
      ];
      const newProjects: Project[] = [
        { id: '2', name: 'New Project', status: 'active' }
      ];
      const previousState: ProjectsState = {
        ...initialState,
        projects: existingProjects,
        loading: true
      };
      
      const action = ProjectsActions.loadProjectsSuccess({ projects: newProjects });
      const state = reducer(previousState, action);
      
      expect(state.projects).toEqual(newProjects);
      expect(state.projects).not.toContain(existingProjects[0]);
    });
    
    it('should handle empty projects array', () => {
      const action = ProjectsActions.loadProjectsSuccess({ projects: [] });
      const state = reducer(initialState, action);
      
      expect(state.projects).toEqual([]);
      expect(state.loading).toBe(false);
    });
  });
  
  describe('Load Projects Failure', () => {
    it('should set error and clear loading state', () => {
      const error = 'Failed to load projects';
      const action = ProjectsActions.loadProjectsFailure({ error });
      const state = reducer(initialState, action);
      
      expect(state.error).toBe(error);
      expect(state.loading).toBe(false);
      expect(state.projects).toEqual([]);
    });
    
    it('should preserve existing projects on error', () => {
      const existingProjects: Project[] = [
        { id: '1', name: 'Existing Project', status: 'active' }
      ];
      const previousState: ProjectsState = {
        ...initialState,
        projects: existingProjects,
        loading: true
      };
      
      const error = 'Network error';
      const action = ProjectsActions.loadProjectsFailure({ error });
      const state = reducer(previousState, action);
      
      expect(state.error).toBe(error);
      expect(state.loading).toBe(false);
      expect(state.projects).toEqual(existingProjects);
    });
  });
  
  describe('Select Project', () => {
    it('should set the selected project', () => {
      const project: Project = { id: '1', name: 'Selected Project', status: 'active' };
      const action = ProjectsActions.selectProject({ project });
      const state = reducer(initialState, action);
      
      expect(state.selectedProject).toEqual(project);
    });
    
    it('should replace previously selected project', () => {
      const firstProject: Project = { id: '1', name: 'First', status: 'active' };
      const secondProject: Project = { id: '2', name: 'Second', status: 'active' };
      
      let state = reducer(initialState, ProjectsActions.selectProject({ project: firstProject }));
      expect(state.selectedProject).toEqual(firstProject);
      
      state = reducer(state, ProjectsActions.selectProject({ project: secondProject }));
      expect(state.selectedProject).toEqual(secondProject);
    });
  });
});
```

### Key Points for Reducer Tests

- Test initial state
- Test each action's effect on state
- Test state transitions (loading → success/failure)
- Test edge cases (empty arrays, null values)
- Verify immutability (state should never mutate)
- Test that unrelated state properties remain unchanged

---

## 3. Testing Effects

### Effect Test Pattern

```typescript
// libs/fabui/learning/data-access/src/lib/+state/projects.effects.spec.ts
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of, throwError } from 'rxjs';
import { cold, hot } from 'jasmine-marbles';
import { ProjectsEffects } from './projects.effects';
import * as ProjectsActions from './projects.actions';
import { ProjectsService } from '../services/projects.service';
import { Project } from '../models/project.model';

describe('ProjectsEffects', () => {
  let actions$: Observable<any>;
  let effects: ProjectsEffects;
  let projectsService: jasmine.SpyObj<ProjectsService>;

  beforeEach(() => {
    const projectsServiceSpy = jasmine.createSpyObj('ProjectsService', ['getProjects']);

    TestBed.configureTestingModule({
      providers: [
        ProjectsEffects,
        provideMockActions(() => actions$),
        { provide: ProjectsService, useValue: projectsServiceSpy }
      ]
    });

    effects = TestBed.inject(ProjectsEffects);
    projectsService = TestBed.inject(ProjectsService) as jasmine.SpyObj<ProjectsService>;
  });

  describe('loadProjects$', () => {
    it('should dispatch loadProjectsSuccess on successful service call', () => {
      const projects: Project[] = [
        { id: '1', name: 'Project 1', status: 'active' },
        { id: '2', name: 'Project 2', status: 'active' }
      ];
      const action = ProjectsActions.loadProjects();
      const outcome = ProjectsActions.loadProjectsSuccess({ projects });

      actions$ = hot('-a', { a: action });
      const response = cold('-b|', { b: projects });
      const expected = cold('--c', { c: outcome });

      projectsService.getProjects.and.returnValue(response);

      expect(effects.loadProjects$).toBeObservable(expected);
    });

    it('should dispatch loadProjectsFailure on service error', () => {
      const error = 'Network error';
      const action = ProjectsActions.loadProjects();
      const outcome = ProjectsActions.loadProjectsFailure({ error });

      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      const expected = cold('--c', { c: outcome });

      projectsService.getProjects.and.returnValue(response);

      expect(effects.loadProjects$).toBeObservable(expected);
    });

    it('should handle empty projects array', () => {
      const projects: Project[] = [];
      const action = ProjectsActions.loadProjects();
      const outcome = ProjectsActions.loadProjectsSuccess({ projects });

      actions$ = hot('-a', { a: action });
      const response = cold('-b|', { b: projects });
      const expected = cold('--c', { c: outcome });

      projectsService.getProjects.and.returnValue(response);

      expect(effects.loadProjects$).toBeObservable(expected);
    });

    it('should handle multiple rapid load requests', () => {
      const projects: Project[] = [
        { id: '1', name: 'Project 1', status: 'active' }
      ];
      const action = ProjectsActions.loadProjects();
      const outcome = ProjectsActions.loadProjectsSuccess({ projects });

      actions$ = hot('-aa', { a: action });
      const response = cold('-b|', { b: projects });
      const expected = cold('--cc', { c: outcome });

      projectsService.getProjects.and.returnValue(response);

      expect(effects.loadProjects$).toBeObservable(expected);
    });
  });
});
```

### Alternative: Simple Effect Test (without marble testing)

```typescript
describe('ProjectsEffects (simple)', () => {
  let actions$: Observable<any>;
  let effects: ProjectsEffects;
  let projectsService: jasmine.SpyObj<ProjectsService>;

  beforeEach(() => {
    const projectsServiceSpy = jasmine.createSpyObj('ProjectsService', ['getProjects']);

    TestBed.configureTestingModule({
      providers: [
        ProjectsEffects,
        provideMockActions(() => actions$),
        { provide: ProjectsService, useValue: projectsServiceSpy }
      ]
    });

    effects = TestBed.inject(ProjectsEffects);
    projectsService = TestBed.inject(ProjectsService) as jasmine.SpyObj<ProjectsService>;
  });

  it('should return loadProjectsSuccess on success', (done) => {
    const projects: Project[] = [
      { id: '1', name: 'Project 1', status: 'active' }
    ];
    
    actions$ = of(ProjectsActions.loadProjects());
    projectsService.getProjects.and.returnValue(of(projects));

    effects.loadProjects$.subscribe(action => {
      expect(action).toEqual(ProjectsActions.loadProjectsSuccess({ projects }));
      done();
    });
  });

  it('should return loadProjectsFailure on error', (done) => {
    const error = 'Network error';
    
    actions$ = of(ProjectsActions.loadProjects());
    projectsService.getProjects.and.returnValue(throwError(() => error));

    effects.loadProjects$.subscribe(action => {
      expect(action).toEqual(ProjectsActions.loadProjectsFailure({ error }));
      done();
    });
  });
});
```

### Key Points for Effect Tests

- Use `provideMockActions` to mock the action stream
- Mock service dependencies with jasmine spies
- Test both success and error scenarios
- Use marble testing for complex timing scenarios (optional)
- Use simple observable tests for straightforward cases
- Test effect outputs, not implementations

---

## 4. Testing Selectors

### Selector Test Pattern

```typescript
// libs/fabui/learning/data-access/src/lib/+state/projects.selectors.spec.ts
import * as ProjectsSelectors from './projects.selectors';
import { ProjectsState } from './projects.reducer';
import { Project } from '../models/project.model';

describe('Projects Selectors', () => {
  const mockProjects: Project[] = [
    { id: '1', name: 'Project Alpha', status: 'active', priority: 'high' },
    { id: '2', name: 'Project Beta', status: 'active', priority: 'low' },
    { id: '3', name: 'Project Gamma', status: 'archived', priority: 'medium' },
  ];

  const mockState: ProjectsState = {
    projects: mockProjects,
    selectedProject: mockProjects[0],
    loading: false,
    error: null
  };

  describe('selectProjects', () => {
    it('should return all projects', () => {
      const result = ProjectsSelectors.selectProjects.projector(mockState);
      
      expect(result).toEqual(mockProjects);
      expect(result.length).toBe(3);
    });

    it('should return empty array when no projects', () => {
      const emptyState: ProjectsState = { ...mockState, projects: [] };
      const result = ProjectsSelectors.selectProjects.projector(emptyState);
      
      expect(result).toEqual([]);
    });
  });

  describe('selectActiveProjects', () => {
    it('should return only active projects', () => {
      const result = ProjectsSelectors.selectActiveProjects.projector(mockProjects);
      
      expect(result.length).toBe(2);
      expect(result.every(p => p.status === 'active')).toBe(true);
    });

    it('should return empty array when no active projects', () => {
      const archivedProjects: Project[] = [
        { id: '1', name: 'Archived', status: 'archived', priority: 'low' }
      ];
      const result = ProjectsSelectors.selectActiveProjects.projector(archivedProjects);
      
      expect(result).toEqual([]);
    });
  });

  describe('selectHighPriorityProjects', () => {
    it('should return only high priority projects', () => {
      const result = ProjectsSelectors.selectHighPriorityProjects.projector(mockProjects);
      
      expect(result.length).toBe(1);
      expect(result[0].priority).toBe('high');
      expect(result[0].name).toBe('Project Alpha');
    });
  });

  describe('selectProjectsLoading', () => {
    it('should return loading state', () => {
      const result = ProjectsSelectors.selectProjectsLoading.projector(mockState);
      
      expect(result).toBe(false);
    });

    it('should return true when loading', () => {
      const loadingState: ProjectsState = { ...mockState, loading: true };
      const result = ProjectsSelectors.selectProjectsLoading.projector(loadingState);
      
      expect(result).toBe(true);
    });
  });

  describe('selectProjectsError', () => {
    it('should return null when no error', () => {
      const result = ProjectsSelectors.selectProjectsError.projector(mockState);
      
      expect(result).toBeNull();
    });

    it('should return error message when present', () => {
      const errorState: ProjectsState = { ...mockState, error: 'Failed to load' };
      const result = ProjectsSelectors.selectProjectsError.projector(errorState);
      
      expect(result).toBe('Failed to load');
    });
  });

  describe('selectSelectedProject', () => {
    it('should return the selected project', () => {
      const result = ProjectsSelectors.selectSelectedProject.projector(mockState);
      
      expect(result).toEqual(mockProjects[0]);
    });

    it('should return null when no project selected', () => {
      const noSelectionState: ProjectsState = { ...mockState, selectedProject: null };
      const result = ProjectsSelectors.selectSelectedProject.projector(noSelectionState);
      
      expect(result).toBeNull();
    });
  });
});
```

### Key Points for Selector Tests

- Test the selector's `projector` function directly
- Test with various state configurations
- Test edge cases (empty arrays, null values)
- Test derived selectors (filters, sorts, calculations)
- Verify memoization behavior if applicable
- Test compound selectors that combine multiple selectors

---

## 5. Testing Facades

### Facade Test Pattern

```typescript
// libs/fabui/learning/data-access/src/lib/+state/facade.spec.ts
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { DataAccessFacade } from './facade';
import * as ProjectsActions from './projects.actions';
import * as ProjectsSelectors from './projects.selectors';
import { Project } from '../models/project.model';

describe('DataAccessFacade', () => {
  let facade: DataAccessFacade;
  let store: MockStore;

  const mockProjects: Project[] = [
    { id: '1', name: 'Project 1', status: 'active' },
    { id: '2', name: 'Project 2', status: 'active' },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DataAccessFacade,
        provideMockStore({
          selectors: [
            { selector: ProjectsSelectors.selectProjects, value: mockProjects },
            { selector: ProjectsSelectors.selectProjectsLoading, value: false },
            { selector: ProjectsSelectors.selectProjectsError, value: null },
          ]
        })
      ]
    });

    facade = TestBed.inject(DataAccessFacade);
    store = TestBed.inject(MockStore);
    spyOn(store, 'dispatch');
  });

  describe('Selectors', () => {
    it('should expose projects$ observable', (done) => {
      facade.projects$.subscribe(projects => {
        expect(projects).toEqual(mockProjects);
        done();
      });
    });

    it('should expose loading$ observable', (done) => {
      facade.loading$.subscribe(loading => {
        expect(loading).toBe(false);
        done();
      });
    });

    it('should expose error$ observable', (done) => {
      facade.error$.subscribe(error => {
        expect(error).toBeNull();
        done();
      });
    });

    it('should update when selector state changes', (done) => {
      const newProjects: Project[] = [
        { id: '3', name: 'Project 3', status: 'active' }
      ];

      store.overrideSelector(ProjectsSelectors.selectProjects, newProjects);
      store.refreshState();

      facade.projects$.subscribe(projects => {
        expect(projects).toEqual(newProjects);
        done();
      });
    });
  });

  describe('Actions', () => {
    it('should dispatch loadProjects action', () => {
      facade.getProjects();
      
      expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.loadProjects());
    });

    it('should dispatch selectProject action', () => {
      const project = mockProjects[0];
      facade.selectProject(project);
      
      expect(store.dispatch).toHaveBeenCalledWith(
        ProjectsActions.selectProject({ project })
      );
    });

    it('should dispatch multiple actions in sequence', () => {
      facade.getProjects();
      facade.selectProject(mockProjects[0]);
      
      expect(store.dispatch).toHaveBeenCalledTimes(2);
    });
  });

  describe('Error Handling', () => {
    it('should expose error when load fails', (done) => {
      const errorMessage = 'Failed to load projects';
      store.overrideSelector(ProjectsSelectors.selectProjectsError, errorMessage);
      store.refreshState();

      facade.error$.subscribe(error => {
        expect(error).toBe(errorMessage);
        done();
      });
    });
  });

  describe('Loading State', () => {
    it('should reflect loading state during data fetch', (done) => {
      store.overrideSelector(ProjectsSelectors.selectProjectsLoading, true);
      store.refreshState();

      facade.loading$.subscribe(loading => {
        expect(loading).toBe(true);
        done();
      });
    });
  });
});
```

### Key Points for Facade Tests

- Use `provideMockStore` to mock the store
- Test that observables expose the correct selectors
- Test that methods dispatch the correct actions
- Verify selector updates trigger observable emissions
- Test error and loading states
- Spy on `store.dispatch` to verify action dispatching

---

## Summary - Quick Reference

### ✅ Testing Checklist

**Actions:**
- [ ] Test action creator returns correct type
- [ ] Test payload is correctly passed
- [ ] Test edge cases (empty, null, special values)

**Reducers:**
- [ ] Test initial state
- [ ] Test each action's state transformation
- [ ] Test state immutability
- [ ] Test error scenarios

**Effects:**
- [ ] Mock service dependencies
- [ ] Test success path
- [ ] Test error path
- [ ] Test with empty/null responses

**Selectors:**
- [ ] Test basic selection
- [ ] Test derived/filtered selections
- [ ] Test with empty state
- [ ] Test edge cases

**Facades:**
- [ ] Test observable exposure
- [ ] Test action dispatching
- [ ] Test state updates
- [ ] Test error handling

---

## Related Documentation

- **NgRx Facade Pattern Memory** - See memory: "NgRx Facade Pattern"
- **Feature Flags** - `.github/instructions/feature-flags.instructions.md`
- **FAB UI Architecture** - `apps/fabui/.cursor/rules/fabui-architecture.mdc`
- **NgRx Official Testing Guide** - https://ngrx.io/guide/testing

---

**Last Updated:** November 13, 2025
**Based on:** Mike Warden's comprehensive NgRx test suite (commit 137bcb6b9c6)

