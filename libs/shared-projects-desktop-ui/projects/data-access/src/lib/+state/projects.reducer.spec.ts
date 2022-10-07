import { SelectedProject } from '@hcworkspace/shared-projects-desktop-ui/projects/model';
import * as DesktopProjectsActions from './projects.actions';
import { reducer } from './projects.reducer';

describe('Desktop Projects Reducer', () => {
  describe('loadProjectMyDistributors ', () => {
    it('Should set myDistributors', () => {
      const initialState = {
        selectedProjectEvent: undefined,
      };

      const selectedProjectEvent: SelectedProject = {
        event: 'OnTest',
        projectId: 'PRJ_123456'
      };

      // Act
      //const action = DesktopProjectsActions.getSelectedProjectEvent(selectedProjectEvent);
      const newState = reducer(initialState as any, undefined);

      // Assert
      expect(newState.selectedProjectEvent).toEqual(selectedProjectEvent);
      //expect(newState.myDistributors[0]).toEqual({ name: 'First Distributor', relationshipId: '1' } as any);
    });
  });
});
