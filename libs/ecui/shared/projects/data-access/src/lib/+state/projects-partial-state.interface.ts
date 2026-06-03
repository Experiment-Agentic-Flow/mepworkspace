import { ECUI_PROJECTS_FEATURE_KEY } from './projects.reducer';
import { ProjectsState } from './projects-state.interface';

export interface ProjectsPartialState {
  readonly [ECUI_PROJECTS_FEATURE_KEY]: ProjectsState;
}
