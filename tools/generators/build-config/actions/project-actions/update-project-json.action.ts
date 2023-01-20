import { getProjects, Tree } from '@nrwl/devkit';
import { getProjectJson } from '../../templates/project-json.template';

export const updateProjectJson = (tree: Tree, projectName: string, projectPath: string) => {
  const projectJson = getProjects(tree).get(projectName);
  const overwriteProjectJson = getProjectJson(projectName, projectPath, projectJson?.tags ?? []);
  tree.write(`${projectPath}/project.json`, JSON.stringify(overwriteProjectJson));
};
