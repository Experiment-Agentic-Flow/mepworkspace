import {
  Tree,
  formatFiles,
} from '@nrwl/devkit';
import { createProjectBuildAction } from './actions/create-project-build.action';

export default async function (tree: Tree, schema: { projectName: string }) {
  await createProjectBuildAction(tree, schema.projectName);
  await formatFiles(tree);
}
