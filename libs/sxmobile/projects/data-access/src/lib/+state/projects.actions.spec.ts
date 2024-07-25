import * as ProjectsActions from "./projects.actions";
import { Paginated, ProcurementProject } from "@hcworkspace/sxmobile/projects/model";
import { refreshProjects } from "./projects.actions";

describe('Projects Actions', () => {
    it('should return loadProjects action', () => {
        expect(ProjectsActions.loadProjects({pageNumber: 1, pageSize: 1}).type).toBe('[Projects] Load Projects');
    });

    it('should return loadProjectsSuccess action', () => {
        expect(ProjectsActions.loadProjectsSuccess({projects: {items: []} as Paginated<ProcurementProject>}).type).toBe('[Projects] Load Projects Success');
    });

    it('should return loadProjectsFailure action', () => {
        expect(ProjectsActions.loadProjectsFailure({errorMessage: 'failed'}).type).toBe(
            '[Projects] Load Projects Failure'
        );
    });

    it('should return refreshProjects action', () => {
        expect(ProjectsActions.refreshProjects().type).toBe(
            '[Projects] Refresh Projects'
        );
    });
});
