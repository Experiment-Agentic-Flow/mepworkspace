import { SelectedProject } from '@hcworkspace/spdui/projects/model';
import { projectsQuery } from './projects.selectors';

describe('SharedProjectsDesktopUiProjects Selectors', () => {
  let storeState: any = null;
  beforeEach(() => {
    storeState = {
      projects: {
        selectedProjectEvent: undefined,
      },
    };
  });
  describe('SetSelectedProjectEvent Selectors', () => {
    it('setSelectedProjectEvent() should set the current project event', () => {
      const selectedProjectEvent = { event: 'OnTest', projectId: 'PRJ_123456' } as SelectedProject;

      const result = projectsQuery.getSelectedProjectEvent({
        ...storeState,
        projects: {
          ...storeState.projects,
          selectedProjectEvent: selectedProjectEvent,
        },
      });

      expect(result).toEqual(selectedProjectEvent);
    });
  });
});
