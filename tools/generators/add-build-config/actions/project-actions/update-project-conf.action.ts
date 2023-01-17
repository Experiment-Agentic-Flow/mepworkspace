import { getProjects, Tree } from '@nrwl/devkit';
import { getProjectConf } from '../../templates/project-conf.template';

export const updateProjectConf = (tree: Tree, projectName: string, projectPath: string) => {
  const projectConf = getProjects(tree).get(projectName);
  const overwriteProjectConf = getProjectConf(projectName, projectPath, projectConf?.tags ?? []);
  tree.write(`${projectPath}/project.json`, JSON.stringify(overwriteProjectConf));
};
