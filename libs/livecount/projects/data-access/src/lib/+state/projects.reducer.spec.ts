import * as LivecountProjectsActions from './projects.actions';
import { ProjectStatus } from '@hcworkspace/shared/platform/projects/model';
import { reducer } from './projects.reducer';

describe('Projects Reducer', () => {
  describe('CreateProjectFromJobCreationSuccess ', () => {
    it('Should add the project to an empty list if projects in state is undefined, set the selectedProjectId and set ProjectStatus to CreateProjectSuccess', () => {
      const initialState = {
        projects: undefined,
        projectStatus: ProjectStatus.Undefined,
      };

      // Act
      const action = LivecountProjectsActions.createProjectFromJobCreationSuccess(<any>{
        name: 'project2',
        id: 'project2',
      });
      const newState = reducer(<any>initialState, action);

      // Assert
      expect(newState.projects).toEqual(<any>[{ name: 'project2', id: 'project2' }]);
      expect(newState.projectStatus).toEqual(ProjectStatus.CreateProjectSuccess);
    });

    it('Should add the project to the existing list of projects, set the selectedProjectId and set ProjectStatus to CreateProjectSuccess', () => {
      const initialState = {
        projects: [{ name: 'project1', id: 'project1' }],
        projectStatus: ProjectStatus.Undefined,
      };

      // Act
      const action = LivecountProjectsActions.createProjectFromJobCreationSuccess(<any>{
        name: 'project2',
        id: 'project2',
      });
      const newState = reducer(<any>initialState, action);

      // Assert
      expect(newState.projects).toEqual(
        jasmine.arrayContaining([
          { name: 'project1', id: 'project1' },
          { name: 'project2', id: 'project2' },
        ])
      );
      expect(newState.projectStatus).toEqual(ProjectStatus.CreateProjectSuccess);
    });
  });
});
