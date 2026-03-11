/**
 * Mock Database Model
 * Type definition for the centralized mock database structure
 */

import { Project } from './project.model';
import { Worker } from './worker.model';
import { WorkPackage } from './work-package.model';
import { Task } from './task.model';

export interface MockDatabase {
  workers: Worker[];
  projects: Project[];
  workPackages: WorkPackage[];
  tasks: Task[];
}

