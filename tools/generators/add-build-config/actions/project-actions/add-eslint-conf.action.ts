import { generateFiles, Tree } from '@nrwl/devkit';

export const addEslintConf = (tree: Tree, projectPath: string) => {
  const templatePath = 'tools/generators/add-build-config/templates/eslintrc';
  const substitutions = {
    tmpl: '',
    projectPath,
    eslintPath: '../'.repeat(projectPath.split('/').length),
  };

  generateFiles(tree, templatePath, projectPath, substitutions);
};
