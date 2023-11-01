import { Project } from '../models/project.models';
import { ProjectPartialState, initialProjectState } from './project.reducer';
import * as ProjectSelectors from './project.selectors';

describe('Project Selectors', () => {
  const ERROR_MSG = 'No Error Available';

  let state: ProjectPartialState;

  beforeEach(() => {
    state = {
      project: { ...initialProjectState, loaded: true }
    };
  });
 
  it('isLoaded() should return the current "loaded" status', () => {
    const result = ProjectSelectors.isLoaded(state);

    expect(result).toBe(true);
  });

});
