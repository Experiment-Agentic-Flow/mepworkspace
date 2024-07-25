import { initialState, reducer } from '@hcworkspace/sxmobile/projects/data-access';
import { Action } from '@ngrx/store';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import * as ProjectsActions from './project.actions';

describe('Projects Reducer', () => {
  const mockBreadcrumbs = [
    {
      id: 'test-id-1',
      name: 'test-name-1',
      path: 'test-path-1',
    },
    {
      id: 'test-id-2',
      name: 'test-name-2',
      path: 'test-path-2',
    },
  ] as Breadcrumb[];

  it('should return the initial state', () => {
    const action = {} as Action;
    const result = reducer(
      {
        projectBreadcrumbs: [],
      },
      action
    );

    expect(result).toStrictEqual(initialState);
  });

  describe('Set Project Breadcrumbs', () => {
    it('should set project breadcrumbs', () => {
      const action = ProjectsActions.setProjectsBreadcrumbs({
        projectBreadcrumbs: [{ name: 'project', path: '/project' }],
      });

      const result = reducer(initialState, action);

      expect(result.projectBreadcrumbs).toEqual([{ name: 'project', path: '/project' }]);
    });
  });

  describe('Add New Breadcrumb', () => {
    it('should add new breadcrumb', () => {
      const action = ProjectsActions.addNewBreadcrumb({
        projectBreadcrumb: { id: 'projects', name: 'projects', path: '/projects' },
      });

      const originalState = { ...initialState, projectBreadcrumbs: mockBreadcrumbs };
      const result = reducer(originalState, action);

      expect(result.projectBreadcrumbs.length).toEqual(3);
    });

    it("should not add new breadcrumb if it's already last", () => {
      const action = ProjectsActions.addNewBreadcrumb({
        projectBreadcrumb: { id: 'test-id-2', name: 'test-name-2', path: 'test-path-2' },
      });

      const originalState = { ...initialState, projectBreadcrumbs: mockBreadcrumbs };
      const result = reducer(originalState, action);

      expect(result.projectBreadcrumbs.length).toEqual(2);
    });
  });

  describe('Project Breadcrumbs Changed', () => {
    it('should change breadcrumbs', () => {
      const action = ProjectsActions.projectsBreadcrumbsChanged({ index: 0 });

      const originalState = { ...initialState, projectBreadcrumbs: mockBreadcrumbs };
      const result = reducer(originalState, action);

      expect(result.projectBreadcrumbs.length).toEqual(1);
    });
  });
});
