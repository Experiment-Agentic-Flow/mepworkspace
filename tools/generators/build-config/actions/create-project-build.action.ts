import { getProjects, Tree } from "@nrwl/devkit";
import { addEslintConf } from "./project-actions/add-eslint-conf.action";
import { updateKarmaConf } from "./project-actions/update-karma-conf.action";
import { updateModuleSpec } from "./project-actions/update-module-spec.action";
import { updateProjectJson } from "./project-actions/update-project-json.action";
import { createProjectGraphAsync } from '@nrwl/workspace/src/core/project-graph'

export const createProjectBuildAction = async (tree: Tree, projectName: string) => {
    const projects = await createProjectGraphAsync();
    const projectNode = projects.nodes[projectName];

    if(projectNode && projectNode.data.sourceRoot && projectNode.data.root) {
        addEslintConf(tree, projectNode.data.root);
        updateKarmaConf(tree, projectNode.data.root);
        updateProjectJson(tree, projectNode.data);
        updateModuleSpec(tree, projectName, projectNode.data.sourceRoot);
    }
    else {
        console.log(`Schematic failed to run. Unable to find the specified project, please check the specified name is correct`);
    }
};