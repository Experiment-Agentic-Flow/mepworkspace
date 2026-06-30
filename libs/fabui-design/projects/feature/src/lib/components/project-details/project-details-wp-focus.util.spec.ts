import { Project } from '@hcworkspace/fabui-design/shared/data-access';
import { resolveProjectDashboardWpFocusAction } from './project-details-wp-focus.util';

describe('resolveProjectDashboardWpFocusAction', () => {
  const mockProject: Project = {
    id: 'PROJ-001',
    name: 'Downtown Office Complex',
    trimbleConnect: { projectId: 'tc-project-uuid' },
  } as Project;

  it('should return navigate with project context when focus is visible and project is loaded', () => {
    const action = resolveProjectDashboardWpFocusAction(true, mockProject);

    expect(action).toEqual({
      type: 'navigate',
      parentRef: {
        id: 'PROJ-001',
        name: 'Downtown Office Complex',
        trimbleConnect: { projectId: 'tc-project-uuid' },
      },
      returnTarget: {
        commands: ['/projects', 'PROJ-001'],
        queryParams: { tab: 'dashboard' },
      },
    });
  });

  it('should return no-project when project is not loaded', () => {
    expect(resolveProjectDashboardWpFocusAction(true, null)).toEqual({ type: 'no-project' });
    expect(resolveProjectDashboardWpFocusAction(true, undefined)).toEqual({ type: 'no-project' });
  });

  it('should return hidden when focus feature is disabled', () => {
    expect(resolveProjectDashboardWpFocusAction(false, mockProject)).toEqual({ type: 'hidden' });
  });
});
