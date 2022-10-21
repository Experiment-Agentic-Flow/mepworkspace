import { SelectedProject } from '@hcworkspace/shared-projects-desktop-ui/projects/model';
import * as DesktopProjectsActions from './projects.actions';
import { reducer } from './projects.reducer';

describe('Desktop Projects Reducer', () => {
  describe('setSelectedProjectEvent ', () => {
    it('Should set selectedProjectEvent', () => {
      const initialState = {
        selectedProjectEvent: undefined,
      };

      const selectedProjectEvent: SelectedProject = {
        event: 'OnTest',
        projectId: 'PRJ_123456'
      };

      // Act
      const action = DesktopProjectsActions.setSelectedProjectEvent({ selectedProjectEvent: selectedProjectEvent });
      const newState = reducer(initialState as any, action);

      // Assert
      expect(newState.selectedProjectEvent).toEqual(selectedProjectEvent);
    });
  });
});
