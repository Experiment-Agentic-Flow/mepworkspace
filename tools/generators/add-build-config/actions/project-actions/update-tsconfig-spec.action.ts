import { Tree } from '@nrwl/devkit';
import { getTsConfigSpec } from '../../templates/tsconfig-spec.template';

export const updateTsConfigSpec = (tree: Tree, projectPath: string) => {
  const tsConfigSpec = getTsConfigSpec(projectPath);
  tree.write(`${projectPath}/tsconfig.spec.json`, JSON.stringify(tsConfigSpec));
};