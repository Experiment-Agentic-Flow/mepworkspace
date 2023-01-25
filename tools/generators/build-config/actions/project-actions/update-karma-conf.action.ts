import { Tree } from '@nrwl/devkit';
import { getKarmaConf } from '../../templates/karma-conf.template';

export const updateKarmaConf = (tree: Tree, projectPath: string) => {
  const karmaConf = getKarmaConf(projectPath);
  tree.write(`${projectPath}/karma.conf.js`, karmaConf);
};
