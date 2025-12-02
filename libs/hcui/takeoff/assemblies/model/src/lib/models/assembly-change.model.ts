import { AssemblyItem } from './assembly-item.model';
import { AssemblyHeaderUpdate } from './update-assembly-line-item.model';

export interface AssemblyChangeTracking {
  headerChanges?: { description?: string; count?: number; length?: number };
  newAssemblyComponents?: Record<string, AssemblyItem>;
  updatedAssemblyComponents?: Record<string, Partial<AssemblyItem>>;
  deletedAssemblyComponentIds?: string[];
}