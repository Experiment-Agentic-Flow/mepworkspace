// *** IMPORTANT ***
// shared/data-access is currently only used by the Sandbox projects component.
// Project shape is aligned with `@hcworkspace/fabui-design/projects/models` (Corsa + ViewModel fields).

import type { ProjectViewModel } from '@hcworkspace/fabui-design/projects/models';
import { ProjectPermissions } from './user.model';

export { ProjectStatus, ProjectPriority } from '@hcworkspace/fabui-design/projects/models';

export type Project = ProjectViewModel & {
  /** Sandbox-only; not sent to Corsa on project wire calls */
  permissions?: ProjectPermissions;
};
