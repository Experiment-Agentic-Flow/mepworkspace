import { Tree } from '@nrwl/devkit';
import { getTsConfig } from '../../templates/tsconfig.template';

export const updateTsConfig = (tree: Tree, projectPath: string) => {
  const tsConfig = getTsConfig(projectPath);
  tree.write(`${projectPath}/tsconfig.json`, JSON.stringify(tsConfig));
};
