import { Project, WpFocusParentProjectRef, WpFocusReturnTarget } from '@hcworkspace/fabui-design/shared/data-access';

export type ProjectDashboardWpFocusAction =
  | { type: 'hidden' }
  | { type: 'no-project' }
  | {
      type: 'navigate';
      parentRef: WpFocusParentProjectRef;
      returnTarget: WpFocusReturnTarget;
    };

export function resolveProjectDashboardWpFocusAction(
  focusVisible: boolean,
  proj: Project | null | undefined
): ProjectDashboardWpFocusAction {
  if (!focusVisible) {
    return { type: 'hidden' };
  }
  if (!proj) {
    return { type: 'no-project' };
  }

  return {
    type: 'navigate',
    parentRef: {
      id: proj.id,
      name: proj.name ?? undefined,
      trimbleConnect: proj.trimbleConnect?.projectId
        ? { projectId: proj.trimbleConnect.projectId }
        : undefined,
    },
    returnTarget: {
      commands: ['/projects', proj.id],
      queryParams: { tab: 'dashboard' },
    },
  };
}
