import { Tree } from '@nrwl/devkit';
import { getTsConfigLib } from '../../templates/tsconfig-lib.template';

export const updateTsConfigLib = (tree: Tree, projectPath: string) => {
  const tsConfigLib = getTsConfigLib(projectPath);
  tree.write(`${projectPath}/tsconfig.lib.json`, JSON.stringify(tsConfigLib));
};