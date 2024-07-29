import { initialState, projectsReducer, SxmobileProjectsState } from '@hcworkspace/sxmobile/projects/data-access';
import { Action } from '@ngrx/store';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import * as ProjectsActions from './projects.actions';
import { Paginated, ProcurementProject } from '@hcworkspace/sxmobile/projects/model';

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

  const mockProjects: ProcurementProject[] = [
    {
      id: '1',
      projectName: 'Westminster Building',
      managerName: 'Tom Green',
      formattedAddress: '123 A St. Beverly Hills, CA 90210',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
    {
      id: '2',
      projectName: 'Children’s Hospital #223',
      managerName: 'Tom Green',
      formattedAddress: '123 Hospital ln., Cambridge, AL, 89098',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
  ];

  const mockProjectsResponse = {
    items: mockProjects,
    itemCount: 2,
    totalPages: 1,
    totalItems: 2,
    pageNumber: 1,
    pageSize: 10
  };
  const mockEmptyProjectsResponse = {
    items: null,
    itemCount: 2,
    totalPages: 1,
    totalItems: 2,
    pageNumber: 1,
    pageSize: 10
  };

  it('should return the initial state', () => {
    const action = {} as Action;
    const result = projectsReducer(
      {
        projectBreadcrumbs: [],
        projects: {
          items: [],
          itemCount: null,
          totalPages: null,
          totalItems: null,
          pageNumber: null,
          pageSize: null,
        },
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

      const result = projectsReducer(initialState, action);

      expect(result.projectBreadcrumbs).toEqual([{ name: 'project', path: '/project' }]);
    });
  });

  describe('Add New Breadcrumb', () => {
    it('should add new breadcrumb', () => {
      const action = ProjectsActions.addNewBreadcrumb({
        projectBreadcrumb: { id: 'projects', name: 'projects', path: '/projects' },
      });

      const originalState = { ...initialState, projectBreadcrumbs: mockBreadcrumbs };
      const result = projectsReducer(originalState, action);

      expect(result.projectBreadcrumbs.length).toEqual(3);
    });

    it("should not add new breadcrumb if it's already last", () => {
      const action = ProjectsActions.addNewBreadcrumb({
        projectBreadcrumb: { id: 'test-id-2', name: 'test-name-2', path: 'test-path-2' },
      });

      const originalState = { ...initialState, projectBreadcrumbs: mockBreadcrumbs };
      const result = projectsReducer(originalState, action);

      expect(result.projectBreadcrumbs.length).toEqual(2);
    });
  });

  describe('Project Breadcrumbs Changed', () => {
    it('should change breadcrumbs', () => {
      const action = ProjectsActions.projectsBreadcrumbsChanged({ index: 0 });

      const originalState = { ...initialState, projectBreadcrumbs: mockBreadcrumbs };
      const result = projectsReducer(originalState, action);

      expect(result.projectBreadcrumbs.length).toEqual(1);
    });
  });

  describe('loadProjectsSuccess', () => {
    [
      {
        value: mockProjectsResponse,
        expected: mockProjectsResponse,
      },
      {
        value: mockEmptyProjectsResponse,
        expected: {
          ...mockEmptyProjectsResponse,
          items: []
        },
      }
    ].forEach(next => {
      it('should set projects with projects result', () => {
        const action = ProjectsActions.loadProjectsSuccess({
          projects: next.value,
        });

        const newState = projectsReducer(initialState, action);
        expect(newState.projects).toEqual(next.expected);
      });
    })
  });

  describe('Refresh Projects', () => {
    it('should clear list of projects when refresh action was called', () => {
      const action = ProjectsActions.refreshProjects();

      const result = projectsReducer(
        <SxmobileProjectsState>{
          projects: { items: mockProjects },
        },
        action
      );

      expect(result.projects).toEqual(initialState.projects);
    });
  });
});
