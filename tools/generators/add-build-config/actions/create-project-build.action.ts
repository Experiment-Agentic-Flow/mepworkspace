import { getProjects, Tree } from "@nrwl/devkit";
import { addEslintConf } from "./project-actions/add-eslint-conf.action";
import { updateKarmaConf } from "./project-actions/update-karma-conf.action";
import { updateProjectConf } from "./project-actions/update-project-conf.action";
import { updateTsConfigLib } from "./project-actions/update-tsconfig-lib.action";
import { updateTsConfigSpec } from "./project-actions/update-tsconfig-spec.action";
import { updateTsConfig } from "./project-actions/update-tsconfig.action";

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
            updateProjectConf(tree, projectName, projectPath);
            updateTsConfig(tree, projectPath);
            updateTsConfigLib(tree, projectPath);
            updateTsConfigSpec(tree, projectPath);
        }
    }
};