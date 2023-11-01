import { Tree } from '@nrwl/devkit';
import { getProjectJson } from '../../templates/project-json.template';
import { ProjectConfiguration } from 'nx/src/config/workspace-json-project-json';

export const updateProjectJson = (tree: Tree, projectConfig: ProjectConfiguration) => {
  const projectName = projectConfig?.name;

  if (projectName) {
    const overwriteProjectJson = getProjectJson(projectName, projectConfig.root, projectConfig?.tags ?? []);
    tree.write(`${projectConfig.root}/project.json`, JSON.stringify(overwriteProjectJson));
  } else {
    console.log(`Updating project.json failed. Project configuration does not have a valid name`);
  }
};
