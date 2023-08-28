import { Tree } from '@nrwl/devkit';

export const updateModuleSpec = (tree: Tree, projectName: string, projectSourcePath: string) => {
  const moduleSpecPath = `${projectSourcePath}/lib/${projectName}.module.spec.ts`;
  const moduleSpecContent = tree.read(moduleSpecPath);

  if (!moduleSpecContent) {
    console.log(`Updating module spec failed. Can't find the ${projectName}.module.spec.ts`);
    return;
  }

  let overwriteModuleSpecContent = moduleSpecContent.toString();
  overwriteModuleSpecContent = overwriteModuleSpecContent.replace(/async/g, 'waitForAsync');
  tree.write(moduleSpecPath, overwriteModuleSpecContent);
};
