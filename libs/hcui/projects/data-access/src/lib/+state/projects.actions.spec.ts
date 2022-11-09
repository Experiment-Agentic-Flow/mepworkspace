import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import * as fromProjects from './projects.actions';

describe('Projects Actions', () => {
  it('should return createProjectFromEstimateCreation action', () => {
    const payload: string = <any>{};
    expect(fromProjects.createProjectFromEstimateCreation(payload).type).toBe(
      '[Projects] Create Project From Estimate Creation'
    );
  });

  it('should return createProjectFromEstimateCreationSuccess action', () => {
    const payload: ProjectResponse = <any>{};
    expect(fromProjects.createProjectFromEstimateCreationSuccess(payload).type).toBe(
      '[Projects] Create Project From Estimate Creation Success'
    );
  });
});
