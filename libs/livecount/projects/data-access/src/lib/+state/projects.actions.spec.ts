import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import * as fromProjects from './projects.actions';

describe('Projects Actions', () => {
  it('should return createProjectFromJobCreation action', () => {
    const payload: string = <any>{};
    expect(fromProjects.createProjectFromJobCreation(payload).type).toBe(
      '[Projects] Create Project From Job Creation'
    );
  });

  it('should return createProjectFromJobCreationSuccess action', () => {
    const payload: ProjectResponse = <any>{};
    expect(fromProjects.createProjectFromJobCreationSuccess(payload).type).toBe(
      '[Projects] Create Project From Job Creation Success'
    );
  });
});
