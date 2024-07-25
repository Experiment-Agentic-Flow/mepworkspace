import { initialState, reducer, SxmobileProjectsState } from "@hcworkspace/sxmobile/projects/data-access";
import { Action } from "@ngrx/store";
import * as ProjectsActions from "./projects.actions";
import { Paginated, ProcurementProject } from "@hcworkspace/sxmobile/projects/model";

describe('Projects Reducer', () => {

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

  it('should return the initial state', () => {
    const action = {} as Action;
    const result = reducer(undefined, action);

    expect(result).toStrictEqual(initialState);
  });

  describe('loadProjectsSuccess', () => {
    it('should set projects with projects result', () => {

      const action = ProjectsActions.loadProjectsSuccess({
        projects: {items:mockProjects} as Paginated<ProcurementProject>,
      });

      const newState = reducer(initialState, action);

      expect(newState.projects).toEqual({items:mockProjects} as Paginated<ProcurementProject>);
    });
  });

  describe('Refresh Projects', () => {
    it('should clear list of projects when refresh action was called', () => {
      const action = ProjectsActions.refreshProjects();

      const result = reducer(
          <SxmobileProjectsState>{
            projects: { items: mockProjects },
          },
          action
      );

      expect(result.projects).toEqual(undefined);
    });
  });
});
