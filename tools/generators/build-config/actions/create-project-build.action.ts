import { getProjects, Tree } from "@nrwl/devkit";
import { addEslintConf } from "./project-actions/add-eslint-conf.action";
import { updateKarmaConf } from "./project-actions/update-karma-conf.action";
import { updateModuleSpec } from "./project-actions/update-module-spec.action";
import { updateProjectJson } from "./project-actions/update-project-json.action";

export const createProjectBuildAction = (tree: Tree, projectName: string) => {
    const projectConfiguration = getProjects(tree).get(projectName);

    if(projectConfiguration) {
        const projectSrcPath = projectConfiguration.sourceRoot;

        if(projectSrcPath) {
            const projectPaths = projectSrcPath.split('/');
            projectPaths.splice(-1);
            const projectPath = projectPaths.join('/');

            addEslintConf(tree, projectPath);
            updateKarmaConf(tree, projectPath);
            updateProjectJson(tree, projectName, projectPath);
            updateModuleSpec(tree, projectName, projectSrcPath);
        }
    }
};